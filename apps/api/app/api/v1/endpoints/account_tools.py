"""Development account verification and private attachments."""

import hashlib
import secrets
import smtplib
import time
from email.message import EmailMessage
from urllib.parse import unquote

from fastapi import APIRouter, Header, HTTPException, Request, Response
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool

from app.api.v1.endpoints import rehearsal as store
from app.core.config import settings
from app.database.accounts import CONSTRAINT_ERRORS, Store, transaction
from app.services.rehearsal import Market

router = APIRouter(prefix="/rehearsal")
LIMIT = 5 * 1024 * 1024


def session(db: Store, authorization: str) -> tuple[str, str]:
    store.schema(db)
    row = db.execute(
        "SELECT actor,state FROM sessions s JOIN accounts a ON a.digest=s.account JOIN rooms ON room=id WHERE s.digest=? AND s.expires>?",
        (store.digest(authorization), int(time.time())),
    ).fetchone()
    if not row:
        raise HTTPException(401, "Sign in again")
    return str(row[0]), str(row[1])


class Mailbox(BaseModel):
    email: str = Field(
        max_length=180, pattern=r"^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.test$"
    )


class Proof(BaseModel):
    code: str = Field(pattern=r"^[0-9]{8}$")


def deliver(email: str, code: str) -> None:
    message = EmailMessage()
    message["From"] = "accounts@utsav.test"
    message["To"] = email
    message["Subject"] = "Verify your development account"
    message.set_content(f"Your verification code is {code}. It expires in ten minutes.")
    with smtplib.SMTP(settings.test_mail_host, 1025, timeout=5) as mail:
        mail.send_message(message)


@router.post("/verification")
def challenge(data: Mailbox, authorization: str = Header()) -> dict[str, bool]:
    now = int(time.time())
    address = data.email.lower()
    target = hashlib.sha256(address.encode()).hexdigest()
    code = f"{secrets.randbelow(100000000):08d}"
    nonce = secrets.token_hex(16)
    with transaction(store.DB) as db:
        actor, _ = session(db, authorization)
        if actor == "Reviewer":
            raise HTTPException(403, "Reviewer accounts require operator verification")
        if db.execute(
            "SELECT 1 FROM profiles WHERE actor=? AND verified IS NOT NULL", (actor,)
        ).fetchone():
            raise HTTPException(409, "Already verified")
        if db.execute(
            "SELECT 1 FROM challenges WHERE (actor=? OR target=?) AND sent>?",
            (actor, target, now - 60),
        ).fetchone():
            raise HTTPException(429, "Wait a minute before requesting another code")
        db.execute(
            "INSERT INTO challenges VALUES (?,?,?,?,?,0) ON CONFLICT(actor) DO UPDATE SET target=excluded.target,nonce=excluded.nonce,proof=excluded.proof,sent=excluded.sent,attempts=0",
            (
                actor,
                target,
                nonce,
                hashlib.sha256((nonce + code).encode()).hexdigest(),
                now,
            ),
        )
    try:
        deliver(address, code)
    except OSError as exc:
        with transaction(store.DB) as db:
            db.execute("DELETE FROM challenges WHERE nonce=?", (nonce,))
        raise HTTPException(503, "Test inbox unavailable") from exc
    return {"sent": True}


@router.post("/verification/confirm")
def confirm(data: Proof, authorization: str = Header()) -> dict[str, bool]:
    with transaction(store.DB) as db:
        actor, _ = session(db, authorization)
        row = db.execute(
            "SELECT target,nonce,proof FROM challenges WHERE actor=? AND attempts<5 AND sent>?",
            (actor, int(time.time()) - 600),
        ).fetchone()
        if row and secrets.compare_digest(
            row[2], hashlib.sha256((row[1] + data.code).encode()).hexdigest()
        ):
            try:
                db.execute(
                    "INSERT INTO profiles(actor,verified,device_key) VALUES (?,?,?) ON CONFLICT(actor) DO UPDATE SET verified=excluded.verified",
                    (actor, row[0], secrets.token_hex(32)),
                )
            except CONSTRAINT_ERRORS as exc:
                raise HTTPException(
                    409, "Email is already bound to another account"
                ) from exc
            db.execute("DELETE FROM challenges WHERE actor=?", (actor,))
            return {"verified": True}
        if row:
            db.execute(
                "UPDATE challenges SET attempts=attempts+1 WHERE actor=?", (actor,)
            )
    raise HTTPException(400, "Code invalid, expired or exhausted")


def save_file(
    authorization: str, plan: str, name: str, content: bytes
) -> dict[str, str]:
    if (
        not content
        or not name
        or len(name) > 140
        or any(ord(c) < 32 or c in "/\\" for c in name)
    ):
        raise HTTPException(422, "Invalid document")
    if (
        name.lower().endswith(".pdf")
        and content.startswith(b"%PDF-")
        and b"%%EOF" in content[-1024:]
    ):
        kind = "application/pdf"
    elif (
        name.lower().endswith(".png")
        and content.startswith(b"\x89PNG\r\n\x1a\n")
        and content.endswith(b"IEND\xaeB`\x82")
    ):
        kind = "image/png"
    elif name.lower().endswith(".txt") and b"\0" not in content:
        try:
            content.decode("utf8")
        except UnicodeDecodeError as exc:
            raise HTTPException(415, "Expected UTF-8 text") from exc
        kind = "text/plain"
    else:
        raise HTTPException(415, "Use PDF, PNG or UTF-8 text")
    with transaction(store.DB) as db:
        actor, state = session(db, authorization)
        if not any(
            e.customer == actor and store.plan_id(e.source) == plan
            for e in Market.model_validate_json(state).events.values()
        ):
            raise HTTPException(404, "Plan unavailable")
        file_id = hashlib.sha256(content).hexdigest()
        if not db.execute(
            "SELECT 1 FROM attachments WHERE actor=? AND plan=? AND id=?",
            (actor, plan, file_id),
        ).fetchone():
            if (
                db.execute(
                    "SELECT COUNT(*) FROM attachments WHERE actor=?", (actor,)
                ).fetchone()[0]
                >= 50
            ):
                raise HTTPException(409, "Account file limit reached")
            db.execute(
                "INSERT INTO attachments VALUES (?,?,?,?,?,?)",
                (actor, plan, file_id, name, kind, content),
            )
    return {"id": file_id}


@router.post("/files/{plan}")
async def upload(
    plan: str,
    request: Request,
    authorization: str = Header(),
    x_filename: str = Header(),
) -> dict[str, str]:
    store.digest(authorization)
    raw = bytearray()
    async for chunk in request.stream():
        if len(raw) + len(chunk) > LIMIT:
            raise HTTPException(413, "Maximum file size is 5 MiB")
        raw.extend(chunk)
    return await run_in_threadpool(
        save_file, authorization, plan, unquote(x_filename), bytes(raw)
    )


@router.api_route("/files/{plan}/{file_id}", methods=["GET", "DELETE"])
def attachment(
    plan: str, file_id: str, request: Request, authorization: str = Header()
) -> Response:
    store.digest(authorization)
    with transaction(store.DB) as db:
        actor, _ = session(db, authorization)
        args = (actor, plan, file_id)
        if request.method == "DELETE":
            if db.execute(
                "DELETE FROM attachments WHERE actor=? AND plan=? AND id=?", args
            ).rowcount:
                return Response(status_code=204)
        else:
            row = db.execute(
                "SELECT content FROM attachments WHERE actor=? AND plan=? AND id=?",
                args,
            ).fetchone()
            if row:
                return Response(
                    content=row[0],
                    media_type="application/octet-stream",
                    headers={"Content-Disposition": "attachment"},
                )
    raise HTTPException(404, "Document unavailable")
