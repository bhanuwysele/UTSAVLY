"""Disposable development-only workflow store. No real accounts or bookings."""

import hashlib
import json
import secrets
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, Field

from app.core.config import settings
from app.database.accounts import CONSTRAINT_ERRORS, Store, transaction
from app.services.rehearsal import ROLES, Event, Market, Planner

router = APIRouter(prefix="/rehearsal")
DB = Path(".cache/rehearsals.sqlite3")


def schema(db: Store) -> None:
    if db.postgres:
        return
    db.execute("CREATE TABLE IF NOT EXISTS rooms(id INTEGER PRIMARY KEY, state TEXT)")
    db.execute(
        "CREATE TABLE IF NOT EXISTS actors(key TEXT PRIMARY KEY, role TEXT, room INTEGER)"
    )
    db.execute(
        "CREATE TABLE IF NOT EXISTS accounts(digest TEXT PRIMARY KEY, actor TEXT UNIQUE, room INTEGER)"
    )

    db.execute(
        "CREATE TABLE IF NOT EXISTS sessions(digest TEXT PRIMARY KEY, account TEXT NOT NULL, expires INTEGER NOT NULL)"
    )
    db.execute(
        "CREATE TABLE IF NOT EXISTS receipts(room INTEGER, actor TEXT, version INTEGER, request TEXT, PRIMARY KEY(room,actor,version))"
    )
    db.execute(
        "CREATE TABLE IF NOT EXISTS occupied(room INTEGER, vendor TEXT, day TEXT, slot INTEGER, PRIMARY KEY(room,vendor,day,slot))"
    )

    db.execute(
        "CREATE TABLE IF NOT EXISTS recovery(account TEXT PRIMARY KEY, digest TEXT UNIQUE NOT NULL)"
    )

    db.execute(
        "CREATE TABLE IF NOT EXISTS profiles(actor TEXT PRIMARY KEY,verified TEXT UNIQUE,device_key TEXT NOT NULL)"
    )
    db.execute(
        "CREATE TABLE IF NOT EXISTS challenges(actor TEXT PRIMARY KEY,target TEXT,nonce TEXT,proof TEXT,sent INTEGER,attempts INTEGER)"
    )
    db.execute(
        "CREATE TABLE IF NOT EXISTS attachments(actor TEXT,plan TEXT,id TEXT,name TEXT,kind TEXT,content BLOB,PRIMARY KEY(actor,plan,id))"
    )


def plan_id(source: tuple[str, str] | None) -> str:
    return hashlib.sha256(json.dumps(source).encode()).hexdigest()


def personalize(
    db: Store, actor: str, snapshot: dict[str, object]
) -> dict[str, object]:
    snapshot["actor"] = actor
    if not actor.startswith(("Customer/", "Vendor/")):
        return snapshot
    db.execute(
        "INSERT INTO profiles(actor,device_key) VALUES (?,?) ON CONFLICT(actor) DO NOTHING",
        (actor, secrets.token_hex(32)),
    )
    verified, key = db.execute(
        "SELECT verified,device_key FROM profiles WHERE actor=?", (actor,)
    ).fetchone()
    snapshot["verified"] = bool(verified)
    plans = snapshot.get("plans")
    if isinstance(plans, list):
        snapshot["deviceKey"] = key
        snapshot["queueId"] = hashlib.sha256(key.encode()).hexdigest()
        for plan in plans:
            ref = plan_id((plan["event"], plan["id"]))
            plan["ref"] = ref
            plan["files"] = [
                {"id": i, "name": n, "kind": k}
                for i, n, k in db.execute(
                    "SELECT id,name,kind FROM attachments WHERE actor=? AND plan=?",
                    (actor, ref),
                )
            ]
    return snapshot


def digest(authorization: str) -> str:
    if not authorization.startswith("Bearer ") or (
        not settings.account_postgres and not DB.exists()
    ):
        raise HTTPException(401, "Sign in again")
    return hashlib.sha256(authorization[7:].encode()).hexdigest()


@router.post("/backup")
def backup(authorization: str = Header()) -> dict[str, str]:
    """Require the original account key to replace a recovery code."""
    account = digest(authorization)
    with transaction(DB) as db:
        schema(db)
        if not db.execute(
            "SELECT 1 FROM accounts WHERE digest=? AND actor!='Reviewer'", (account,)
        ).fetchone():
            raise HTTPException(401, "Customer or vendor account key required")
        code = secrets.token_urlsafe(32)
        db.execute(
            "INSERT INTO recovery VALUES (?,?) ON CONFLICT(account) DO UPDATE SET digest=excluded.digest",
            (account, hashlib.sha256(code.encode()).hexdigest()),
        )
        return {"secret": code}


@router.post("/recover")
def recover(authorization: str = Header()) -> dict[str, str]:
    code = digest(authorization)
    with transaction(DB) as db:
        schema(db)
        row = db.execute(
            "SELECT account FROM recovery JOIN accounts ON accounts.digest=recovery.account WHERE recovery.digest=?",
            (code,),
        ).fetchone()
        if not row:
            raise HTTPException(401, "Invalid or used recovery code")
        key = secrets.token_urlsafe(32)
        db.execute(
            "DELETE FROM challenges WHERE actor IN (SELECT actor FROM accounts WHERE digest=?)",
            row,
        )
        db.execute("DELETE FROM recovery WHERE account=?", row)
        db.execute("DELETE FROM sessions WHERE account=?", row)
        db.execute(
            "UPDATE accounts SET digest=? WHERE digest=?",
            (hashlib.sha256(key.encode()).hexdigest(), row[0]),
        )
        return {"secret": key}


@router.get("/catalog")
def catalog() -> list[dict[str, str | int]]:
    if not settings.account_postgres and not DB.exists():
        return []
    with transaction(DB, write=False) as db:
        if (
            not db.postgres
            and not db.execute(
                "SELECT 1 FROM sqlite_master WHERE name='accounts'"
            ).fetchone()
        ):
            return []
        row = db.execute(
            "SELECT state FROM accounts JOIN rooms ON room=id LIMIT 1"
        ).fetchone()
    if not row:
        return []
    market = Market.model_validate_json(row[0])
    now = int(time.time())
    market.expire(now)
    today = (
        datetime.fromtimestamp(now, timezone(timedelta(hours=5, minutes=30)))
        .date()
        .isoformat()
    )
    busy = {
        (e.supplier, e.day)
        for e in market.events.values()
        if e.phase in ("Held", "Reserved", "In service")
    }
    return [
        {
            "vendor": vendor,
            "day": day,
            "service": service,
            "locality": locality,
            "rupees": market.inventory[vendor][day] // 100,
        }
        for vendor, days in market.services.items()
        if market.listings.get(vendor) == "Approved"
        for day, (service, locality) in days.items()
        if day >= today and (vendor, day) not in busy
    ]


@router.post("/session")
def login(authorization: str = Header()) -> dict[str, str]:
    account = digest(authorization)
    with transaction(DB) as db:
        schema(db)
        if not db.execute(
            "SELECT 1 FROM accounts WHERE digest=?", (account,)
        ).fetchone():
            raise HTTPException(401, "Invalid account key")
        now = int(time.time())
        db.execute("DELETE FROM sessions WHERE expires<=?", (now,))
        token = secrets.token_urlsafe(32)
        db.execute(
            "INSERT INTO sessions VALUES (?,?,?)",
            (hashlib.sha256(token.encode()).hexdigest(), account, now + 3600),
        )
        return {"token": token}


@router.post("/logout")
def logout(authorization: str = Header()) -> dict[str, bool]:
    token = digest(authorization)
    with transaction(DB) as db:
        schema(db)
        db.execute("DELETE FROM sessions WHERE digest=?", (token,))
    return {"signedOut": True}


def provision(actor: str, inventory: dict[str, int]) -> str:
    """Issue or rotate a local account key without changing its bookings."""
    import re

    if not re.fullmatch(r"(Customer|Vendor)/[a-zA-Z0-9_-]{1,40}|Reviewer", actor):
        raise ValueError("Invalid account")
    if inventory and not actor.startswith("Vendor/"):
        raise ValueError("Only vendors have inventory")
    key = secrets.token_urlsafe(32)
    with transaction(DB) as db:
        schema(db)
        row = db.execute(
            "SELECT room,state FROM accounts JOIN rooms ON room=id LIMIT 1"
        ).fetchone()
        if row:
            room, state = row
            market = Market.model_validate_json(state)
        else:
            market = Market(events={}, listings={})
            room = db.execute(
                "INSERT INTO rooms(state) VALUES (?) RETURNING id",
                (market.model_dump_json(),),
            ).fetchone()[0]
        if actor.startswith("Vendor/"):
            days = market.inventory.setdefault(actor, {})
            for day, rupees in inventory.items():
                if (
                    type(rupees) is not int
                    or not 0 < rupees <= 100000000
                    or date.fromisoformat(day).isoformat() != day
                ):
                    raise ValueError("Invalid date or rupee amount")
                days[day] = rupees * 100

            market.listings.setdefault(actor, "Draft")
            market.version += 1
            db.execute(
                "UPDATE rooms SET state=? WHERE id=?", (market.model_dump_json(), room)
            )
        db.execute("DELETE FROM challenges WHERE actor=?", (actor,))
        db.execute(
            "DELETE FROM recovery WHERE account IN (SELECT digest FROM accounts WHERE actor=?)",
            (actor,),
        )
        db.execute(
            "DELETE FROM sessions WHERE account IN (SELECT digest FROM accounts WHERE actor=?)",
            (actor,),
        )
        db.execute(
            "INSERT INTO accounts VALUES (?,?,?) ON CONFLICT(actor) DO UPDATE SET digest=excluded.digest,room=excluded.room",
            (hashlib.sha256(key.encode()).hexdigest(), actor, room),
        )
    return key


@router.post("/start")
def start() -> dict[str, str]:
    keys = {role: secrets.token_urlsafe(32) for role in ROLES}
    with transaction(DB) as db:
        schema(db)
        room = db.execute(
            "INSERT INTO rooms(state) VALUES (?) RETURNING id",
            (Market().model_dump_json(),),
        ).fetchone()[0]
        db.executemany(
            "INSERT INTO actors VALUES (?,?,?)",
            [(key, role, room) for role, key in keys.items()],
        )
    return keys


class Listing(BaseModel):
    day: date
    rupees: int = Field(strict=True, ge=1, le=100000000)
    service: str = Field(min_length=1, max_length=60, pattern=r"^\S[^\r\n]*$")
    locality: str = Field(min_length=1, max_length=100, pattern=r"^\S[^\r\n]*$")


class Ceremony(BaseModel):
    remove: bool = False
    revision: int | None = Field(default=None, ge=0)
    planner: Planner | None = None
    eventDate: date | None = None
    eventGuests: int = Field(default=0, ge=0)
    eventBudget: int = Field(default=0, ge=0)
    eventLocation: str = Field(default="", max_length=150)
    occasion: str = Field(default="", max_length=80)
    parent: str = Field(default="", max_length=100)
    guests: int = Field(default=0, ge=0, le=10000000)
    location: str = Field(default="", max_length=150)
    budget: int = Field(default=0, ge=0)
    venue: str = Field(default="", max_length=150)
    time: str = Field(default="", max_length=80)
    event: str = Field(min_length=1, max_length=128)
    id: str = Field(min_length=1, max_length=128)
    name: str = Field(min_length=1, max_length=80)
    date: date


class Change(BaseModel):
    schedule: list[Ceremony] = Field(default_factory=list, max_length=100)
    listing: Listing | None = None
    ceremony: Ceremony | None = None
    version: int = Field(ge=0)
    command: str = Field(max_length=320)


@router.post("/view")
def view(change: Change, authorization: str = Header()) -> dict[str, object]:
    if not authorization.startswith("Bearer ") or (
        not settings.account_postgres and not DB.exists()
    ):
        raise HTTPException(401, "Start a new rehearsal")
    with transaction(DB) as db:
        schema(db)
        row = db.execute(
            "SELECT role,room,state FROM actors JOIN rooms ON room=id WHERE key=?",
            (authorization[7:],),
        ).fetchone()
        account = not row
        if account:
            row = db.execute(
                "SELECT actor,room,state FROM sessions s JOIN accounts a ON a.digest=s.account JOIN rooms ON room=id WHERE s.digest=? AND s.expires>?",
                (digest(authorization), int(time.time())),
            ).fetchone()
        if not row:
            raise HTTPException(401, "Unknown session")
        actor, room, state = row
        market = Market.model_validate_json(state)
        now = int(time.time())
        market.expire(now)
        if (
            sum(
                map(
                    bool,
                    (change.command, change.ceremony, change.schedule, change.listing),
                )
            )
            > 1
        ):
            raise HTTPException(422, "Select one operation")
        request = hashlib.sha256(change.model_dump_json().encode()).hexdigest()
        record = account and bool(
            change.command
            or change.listing
            or change.schedule
            or (change.ceremony and change.ceremony.revision is not None)
        )
        if record:
            receipt = db.execute(
                "SELECT request FROM receipts WHERE room=? AND actor=? AND version=?",
                (room, actor, change.version),
            ).fetchone()
            if receipt and receipt[0] == request:
                return personalize(db, actor, market.view(actor, now))
            if change.version != market.version:
                raise HTTPException(409, "State changed. Refresh before retrying.")
        if listing := change.listing:
            if not account or actor not in market.inventory:
                raise HTTPException(403, "Vendor account required")
            if market.listings[actor] in ("Pending", "Suspended"):
                raise HTTPException(
                    403, "Listing cannot be edited during review or suspension"
                )
            if (
                listing.day
                < datetime.fromtimestamp(
                    now, timezone(timedelta(hours=5, minutes=30))
                ).date()
            ):
                raise HTTPException(422, "Choose today or a future date")
            day = listing.day.isoformat()
            if any(
                e.day == day
                and actor in e.bids
                and e.phase not in ("Cancelled", "Archived", "Completed")
                for e in market.events.values()
            ):
                raise HTTPException(409, "An open enquiry already uses this date")
            market.inventory[actor][day] = listing.rupees * 100
            market.services.setdefault(actor, {})[day] = (
                listing.service,
                listing.locality,
            )
            if market.listings[actor] == "Approved" and any(
                e.supplier == actor and e.phase == "Held"
                for e in market.events.values()
            ):
                raise HTTPException(
                    409, "Finish pending holds before resubmitting inventory"
                )
            market.listings[actor] = "Draft"
            market.version += 1
        ceremonies = change.schedule or ([change.ceremony] if change.ceremony else [])
        if len({item.event for item in ceremonies}) > 1 or len(
            {item.id for item in ceremonies}
        ) != len(ceremonies):
            raise HTTPException(422, "Use unique ceremonies from one event")
        original_version = market.version
        for c in ceremonies:
            details = c.model_dump(
                mode="json", exclude={"planner", "revision", "remove"}
            )
            if not account or not actor.startswith("Customer/") or change.command:
                raise HTTPException(403, "Customer account required")
            source = (c.event, c.id)
            existing = next(
                (
                    e
                    for e in market.events.values()
                    if e.customer == actor and e.source == source
                ),
                None,
            )
            if c.revision is not None and (
                not existing or existing.revision != c.revision
            ):
                raise HTTPException(
                    409, "Planner changed on another device. Refresh before saving."
                )
            if c.remove:
                if (
                    c.revision is None
                    or not existing
                    or existing.bids
                    or existing.phase not in ("Draft", "Planning")
                ):
                    raise HTTPException(
                        409, "Only unrequested account ceremonies can be removed"
                    )
                db.execute(
                    "DELETE FROM attachments WHERE actor=? AND plan=?",
                    (actor, plan_id(source)),
                )
                market.sequence = max(market.sequence, len(market.events))
                del market.events[
                    next(k for k, v in market.events.items() if v is existing)
                ]
                market.version += 1
                continue
            if existing is None:
                market.sequence = max(market.sequence, len(market.events)) + 1
                label = f"#{market.sequence} {c.name} ({c.date})"
                market.events[label] = Event(
                    customer=actor,
                    source=source,
                    day=c.date.isoformat(),
                    details=details,
                    planner=c.planner or Planner(),
                )
                market.version += 1
            elif existing.details != details:
                if (
                    existing.bids
                    or existing.phase not in ("Planning", "Draft")
                    or change.version != original_version
                ):
                    raise HTTPException(
                        409,
                        "Refresh first. Linked requests keep their original details.",
                    )
                if (
                    existing.day != c.date.isoformat()
                    or existing.details.get("name") != c.name
                ):
                    old_label = next(
                        k for k, v in market.events.items() if v is existing
                    )
                    del market.events[old_label]
                    market.events[f"{old_label.split()[0]} {c.name} ({c.date})"] = (
                        existing
                    )
                    existing.day = c.date.isoformat()
                existing.details = details
                existing.revision += 1
                market.version += 1
            if (
                existing
                and c.revision is not None
                and c.planner is not None
                and existing.planner != c.planner
            ):
                if change.version != original_version:
                    raise HTTPException(409, "Planner changed. Refresh before editing.")
                existing.planner = c.planner
                existing.revision += 1
                market.version += 1
        snapshot = market.view(actor, now)
        if change.command:
            if change.version != market.version:
                raise HTTPException(
                    409, "State changed. Refresh to check the latest result."
                )
            if change.command not in list_of_actions(snapshot):
                raise HTTPException(403, "Action unavailable")
            try:
                market.view(actor, now, change.command)
            except ValueError as error:
                raise HTTPException(409, str(error)) from error
            market.version += 1
            snapshot = market.view(actor, now)
        if record:
            db.execute(
                "INSERT INTO receipts VALUES (?,?,?,?)",
                (room, actor, change.version, request),
            )
        if market.model_dump_json() != state:
            if account:
                db.execute("DELETE FROM occupied WHERE room=?", (room,))
                try:
                    db.executemany(
                        "INSERT INTO occupied VALUES (?,?,?,?)",
                        [
                            (room, e.supplier, e.day, e.slot)
                            for e in market.events.values()
                            if e.phase in ("Held", "Reserved", "In service")
                        ],
                    )
                except CONSTRAINT_ERRORS as error:
                    raise HTTPException(409, "Slot unavailable") from error
            db.execute(
                "UPDATE rooms SET state=? WHERE id=?", (market.model_dump_json(), room)
            )
        return personalize(db, actor, snapshot)


def list_of_actions(snapshot: dict[str, object]) -> list[str]:
    actions = snapshot["actions"]
    if not isinstance(actions, list):
        raise TypeError("Invalid action list")
    return actions
