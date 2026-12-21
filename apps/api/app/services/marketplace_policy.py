"""Proposed sandbox rules. Pure calculations, no authorization or inventory writes."""

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta


def _utc(value: datetime) -> datetime:
    if value.utcoffset() is None:
        raise ValueError("Offset required")
    return value.astimezone(UTC)


def _percent(paise: int, rate: int) -> int:
    if type(paise) is not int or paise < 0:
        raise ValueError("Expected nonnegative integer paise")
    return (paise * rate + 50) // 100


@dataclass(frozen=True)
class Slot:
    resource: str
    start: datetime
    end: datetime

    def __post_init__(self) -> None:
        if not self.resource or _utc(self.start) >= _utc(self.end):
            raise ValueError("Invalid resource window")

    def overlaps(self, other: "Slot") -> bool:
        return (
            self.resource == other.resource
            and _utc(self.start) < _utc(other.end)
            and _utc(other.start) < _utc(self.end)
        )


@dataclass(frozen=True)
class Offer:
    request: str
    vendor: str
    revision: int
    expires: datetime
    slot: Slot
    total: int


@dataclass(frozen=True)
class Selection:
    deposit: int
    expires: datetime
    alternatives: tuple[Offer, ...]


def select_offer(
    offer: Offer,
    expected_revision: int,
    now: datetime,
    current: list[Offer],
    occupied: list[Slot],
) -> Selection:
    """Evaluate a locked snapshot of current, authorized offers and active intervals.

    The caller must enforce the exclusion constraint in the transaction. Alternatives
    stay open until confirmation and must be re-read before closing them.
    """
    latest = [
        q for q in current if (q.request, q.vendor) == (offer.request, offer.vendor)
    ]
    if (
        latest != [offer]
        or expected_revision != offer.revision
        or expected_revision < 1
    ):
        raise ValueError("Stale or ambiguous offer")
    until = min(
        _utc(offer.expires), _utc(offer.slot.start), _utc(now) + timedelta(minutes=15)
    )
    if until <= _utc(now) or any(offer.slot.overlaps(slot) for slot in occupied):
        raise ValueError("Expired or unavailable")
    deposit = _percent(offer.total, 25)
    if not deposit:
        raise ValueError("Deposit must be positive")
    return Selection(
        deposit,
        until,
        tuple(
            q
            for q in current
            if q.request == offer.request
            and q.vendor != offer.vendor
            and _utc(q.expires) > _utc(now)
        ),
    )


def refund_paise(paid: int, start: datetime, cancelled: datetime) -> int:
    """Customer cancellation before service, excluding disputes and vendor faults."""
    remaining = _utc(start) - _utc(cancelled)
    if remaining <= timedelta(0):
        raise ValueError("Manual review required")
    rate = (
        100
        if remaining >= timedelta(days=30)
        else 50
        if remaining >= timedelta(days=7)
        else 15
    )
    return _percent(paid, rate)
