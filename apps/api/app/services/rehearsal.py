"""Local synthetic marketplace. One isolated set of actors per rehearsal."""

from typing import Annotated

from pydantic import BaseModel, Field, field_validator

CUSTOMERS = ("Customer A", "Customer B")
VENDORS = ("Studio", "Crew")
ROLES = (*CUSTOMERS, *VENDORS, "Organizer", "Reviewer")


class Bid(BaseModel):
    messages: list[str] = Field(default_factory=list)
    prices: list[int] = Field(default_factory=list)
    expires: int = 0
    waiting: bool = True


class Task(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    owner: str = Field(default="", max_length=100)
    time: str = Field(default="", max_length=100)
    done: bool = False


class Planner(BaseModel):
    notes: str = Field(default="", max_length=10000)
    tasks: list[Task] = Field(default_factory=list, max_length=300)
    timeline: list[Task] = Field(default_factory=list, max_length=300)
    documents: list[Annotated[str, Field(min_length=1, max_length=512)]] = Field(
        default_factory=list, max_length=50
    )
    assignments: dict[
        Annotated[str, Field(min_length=1, max_length=100)],
        Annotated[int, Field(ge=0, le=1000000000)],
    ] = Field(default_factory=dict, max_length=100)

    @field_validator("assignments")
    @classmethod
    def validate_allocations(cls, values: dict[str, int]) -> dict[str, int]:
        names = {name.strip().casefold() for name in values}
        if "" in names or len(names) != len(values):
            raise ValueError("Use distinct vendor names")
        return values


class Event(BaseModel):
    revision: int = 0
    planner: Planner = Field(default_factory=Planner)
    details: dict[str, str | int | None] = Field(default_factory=dict)
    customer: str = ""
    source: tuple[str, str] | None = None
    day: str = ""
    phase: str = "Draft"
    delegated: bool = False
    bids: dict[str, Bid] = Field(default_factory=dict)
    supplier: str = ""
    slot: int = 0
    until: int = 0
    history: list[str] = Field(default_factory=list)


class Market(BaseModel):
    sequence: int = 0
    services: dict[str, dict[str, tuple[str, str]]] = Field(default_factory=dict)
    inventory: dict[str, dict[str, int]] = Field(default_factory=dict)
    version: int = 0
    listings: dict[str, str] = Field(
        default_factory=lambda: dict.fromkeys(VENDORS, "Draft")
    )
    events: dict[str, Event] = Field(
        default_factory=lambda: {c: Event() for c in CUSTOMERS}
    )

    def expire(self, now: int) -> None:
        for event in self.events.values():
            if event.phase == "Held" and event.until <= now:
                event.phase = "Planning"
                event.supplier = ""
                event.history.append("Hold expired")
                self.version += 1

    def view(self, actor: str, now: int, command: str = "") -> dict[str, object]:
        """Derive available commands and enforce the same guards on writes."""
        lines: list[str] = []
        actions: list[str] = []

        def choose(label: str) -> bool:
            actions.append(label)
            return command == label

        for vendor, status in self.listings.items():
            if actor in (vendor, "Reviewer") or status == "Approved":
                lines.append(f"{vendor} · {status}")
                for day, price in self.inventory.get(vendor, {}).items():
                    if terms := self.services.get(vendor, {}).get(day):
                        lines.append(f"{vendor} | {terms[0]} | {terms[1]}")
                    lines.append(f"{vendor} · {day} · ₹{price // 100}")
            if (
                actor == vendor
                and (vendor not in self.inventory or self.inventory[vendor])
                and status in ("Draft", "Rejected")
                and (choose(f"Submit {vendor} for review"))
            ):
                self.listings[vendor] = "Pending"
            if actor == "Reviewer":
                targets = {
                    "Pending": ["Approved", "Rejected"],
                    "Approved": ["Suspended"],
                    "Suspended": ["Approved"],
                }
                for target in targets.get(status, []):
                    if choose(f"Set {vendor} to {target}"):
                        self.listings[vendor] = target

        for owner, e in self.events.items():
            customer = e.customer or owner
            manager = actor == customer or (actor == "Organizer" and e.delegated)
            if not manager and actor not in e.bids:
                continue
            prefix = f"{owner} · "

            def act(label: str, prefix: str = prefix, e: Event = e) -> bool:
                if choose(prefix + label):
                    e.history.append(f"{actor} · {label}")
                    return True
                return False

            if e.details:
                lines.append(
                    f"{prefix}{e.details['name']} | {e.day} {e.details['time']} | {e.details['location']} | {e.details['guests']} guests"
                )
                if manager:
                    lines.append(
                        f"{e.details['parent']} | {e.details['venue']} | Budget INR {e.details['budget']}"
                    )
                    if e.details.get("eventDate"):
                        lines.append(
                            f"{e.details['occasion']} | {e.details['eventDate']} | {e.details['eventLocation']} | {e.details['eventGuests']} guests | Total INR {e.details['eventBudget']}"
                        )
            if manager:
                lines.append(prefix + e.phase)
                lines.extend(e.history)
                if (
                    actor == customer
                    and not e.customer
                    and e.phase
                    in (
                        "Draft",
                        "Planning",
                        "Held",
                        "Reserved",
                    )
                    and (act("Revoke organizer" if e.delegated else "Invite organizer"))
                ):
                    e.delegated = not e.delegated
                if e.phase == "Draft" and act("Start planning"):
                    e.phase = "Planning"
                if e.phase == "Planning":
                    for vendor, status in self.listings.items():
                        if (
                            status == "Approved"
                            and (not e.day or e.day in self.inventory[vendor])
                            and self.matches(vendor, e)
                            and vendor not in e.bids
                            and act(f"Request {vendor}")
                        ):
                            e.bids[vendor] = Bid(
                                messages=[e.day or "Photography · 2 hours"]
                            )
                if (
                    actor == customer
                    and e.phase in ("Draft", "Planning", "Held", "Reserved")
                    and act("Cancel event")
                ):
                    e.phase = "Cancelled"
                if (
                    actor == customer
                    and e.phase in ("Cancelled", "Completed")
                    and act("Archive event")
                ):
                    e.phase = "Archived"

            if (
                manager
                and e.day
                and e.phase == "Planning"
                and not e.bids
                and not any(
                    self.listings[v] == "Approved" and self.matches(v, e)
                    for v in self.inventory
                )
            ):
                lines.append(
                    prefix + "No approved availability for this date and locality"
                )
            for vendor, bid in e.bids.items():
                if not manager and actor != vendor:
                    continue
                lines.append(prefix + vendor + " · " + " / ".join(bid.messages))
                for i, price in enumerate(bid.prices, 1):
                    state = (
                        "Superseded"
                        if i < len(bid.prices) or bid.waiting
                        else "Expired"
                        if bid.expires <= now
                        else "Current"
                    )
                    lines.append(f"{vendor} v{i} · ₹{price // 100} · {state}")
                if e.phase != "Planning" or self.listings[vendor] != "Approved":
                    if actor == vendor and vendor != e.supplier:
                        lines.append("Enquiry paused or closed")
                    continue
                if actor == vendor and (bid.waiting or bid.expires <= now):
                    for price in (
                        (self.inventory[vendor][e.day],)
                        if e.day
                        else (1200000, 1500000)
                    ):
                        if act(f"Quote ₹{price // 100}"):
                            bid.prices.append(price)
                            bid.waiting = False
                            bid.expires = now + 86400
                if manager and not bid.waiting:
                    if act(f"Request revision from {vendor}"):
                        bid.waiting = True
                        bid.messages.append("Please revise the package")
                    if actor == customer and bid.expires > now:
                        for slot in (1,) if e.day else (1, 2):
                            if act(f"Hold {vendor} v{len(bid.prices)} slot {slot}"):
                                self.check_slot(vendor, slot, e.day)
                                e.supplier = vendor
                                e.phase = "Held"
                                e.slot = slot
                                e.until = min(now + 900, bid.expires)

            if e.phase not in ("Held", "Reserved", "In service") or not (
                manager or actor == e.supplier
            ):
                continue
            lines.append(f"{e.supplier} · {e.phase} · slot {e.slot}")
            if e.phase == "Held":
                lines.append(f"Hold remaining at refresh · {e.until - now}s")
                if (
                    actor == customer
                    and self.listings[e.supplier] == "Approved"
                    and act("Reserve without payment")
                ):
                    e.phase = "Reserved"
            if e.phase == "Reserved":
                if (
                    actor == customer
                    and self.listings[e.supplier] == "Approved"
                    and not e.day
                    and act("Move to other slot")
                ):
                    self.check_slot(e.supplier, 3 - e.slot)
                    e.slot = 3 - e.slot
                if (
                    actor == e.supplier
                    and self.listings[actor] == "Approved"
                    and act("Start service")
                ):
                    e.phase = "In service"
            if (
                actor in (customer, e.supplier)
                and e.phase in ("Held", "Reserved")
                and act("Release booking")
            ):
                e.supplier = ""
                e.phase = "Planning"
            if (
                actor == e.supplier
                and e.phase == "In service"
                and act("Complete service")
            ):
                e.phase = "Completed"
        if command and command not in actions:
            raise ValueError("Action unavailable")
        result: dict[str, object] = {
            "lines": lines,
            "actions": actions,
            "version": self.version,
        }
        if actor.startswith("Customer/"):
            result["plans"] = [
                {
                    **e.details,
                    "editable": not e.bids and e.phase in ("Draft", "Planning"),
                    "revision": e.revision,
                    "planner": e.planner.model_dump(),
                }
                for e in self.events.values()
                if e.customer == actor and e.details
            ]
        return result

    def matches(self, vendor: str, event: Event) -> bool:
        if not event.day:
            return True
        if event.day not in self.inventory.get(vendor, {}):
            return False
        terms = self.services.get(vendor, {}).get(event.day)
        if (
            terms
            and str(event.details.get("location", "")).split(",")[0].strip().casefold()
            != terms[1].split(",")[0].strip().casefold()
        ):
            return False
        return not any(
            e.supplier == vendor
            and e.day == event.day
            and e.phase in ("Held", "Reserved", "In service")
            for e in self.events.values()
        )

    def check_slot(self, vendor: str, slot: int, day: str = "") -> None:
        if any(
            e.supplier == vendor
            and e.day == day
            and e.slot == slot
            and e.phase in ("Held", "Reserved", "In service")
            for e in self.events.values()
        ):
            raise ValueError("Slot unavailable. Choose another slot.")
