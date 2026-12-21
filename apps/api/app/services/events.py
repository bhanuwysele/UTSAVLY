"""Opt-in, pseudonymous product events. Never pass contact details or guest lists."""

from app.services.providers import analytics


def record_catalog_view(anonymous_id: str) -> None:
    client = analytics()
    if client is not None:
        client.capture("catalog_viewed", distinct_id=anonymous_id)


def catalog_experiment(anonymous_id: str) -> bool:
    client = analytics()
    if client is None:
        return False
    return bool(client.evaluate_flags(anonymous_id).is_enabled("catalog-experiment"))
