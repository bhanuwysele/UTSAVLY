from dataclasses import replace
from datetime import UTC, datetime, timedelta

import pytest
from app.services.marketplace_policy import Offer, Slot, refund_paise, select_offer

NOW = datetime(2030, 1, 1, tzinfo=UTC)
START = NOW + timedelta(days=40)
SLOT = Slot("crew", START, START + timedelta(hours=2))
OFFER = Offer("request-a", "vendor-a", 2, NOW + timedelta(hours=1), SLOT, 10002)


def test_scope_and_revision():
    rival = replace(OFFER, vendor="vendor-b")
    unrelated = replace(rival, request="request-b")
    result = select_offer(OFFER, 2, NOW, [OFFER, rival, unrelated], [])
    assert result.alternatives == (rival,)
    assert result.deposit == 2501
    assert result.expires == NOW + timedelta(minutes=15)


def test_no_stale_selection_or_unlisted_revision():
    for current in ([], [replace(OFFER, revision=3)], [replace(OFFER, total=999)]):
        with pytest.raises(ValueError):
            select_offer(OFFER, 2, NOW, current, [])
    with pytest.raises(ValueError):
        select_offer(OFFER, 1, NOW, [OFFER], [])
    with pytest.raises(ValueError):
        select_offer(OFFER, 2, OFFER.expires, [OFFER], [])


def test_resource_conflict_and_adjacent_windows():
    clash = replace(
        SLOT, start=SLOT.end - timedelta(seconds=1), end=SLOT.end + timedelta(hours=1)
    )
    with pytest.raises(ValueError):
        select_offer(OFFER, 2, NOW, [OFFER], [clash])
    adjacent = replace(clash, start=SLOT.end)
    short = replace(OFFER, expires=NOW + timedelta(seconds=20))
    assert (
        select_offer(
            short, 2, NOW, [short], [adjacent, replace(SLOT, resource="other")]
        ).expires
        == short.expires
    )


@pytest.mark.parametrize(
    ("days", "seconds", "expected"),
    [(30, 0, 10001), (30, -1, 5001), (7, 0, 5001), (7, -1, 1500)],
)
def test_refund_boundary(days, seconds, expected):
    assert (
        refund_paise(10001, START, START - timedelta(days=days, seconds=seconds))
        == expected
    )


def test_invalid_times_and_amounts():
    with pytest.raises(ValueError):
        Slot("crew", START, START)
    with pytest.raises(ValueError):
        Slot("crew", START.replace(tzinfo=None), SLOT.end)
    with pytest.raises(ValueError):
        refund_paise(-1, START, NOW)
    with pytest.raises(ValueError):
        refund_paise(100, START, START)
