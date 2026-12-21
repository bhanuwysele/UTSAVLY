from unittest.mock import patch

import pytest
from app.core.config import settings
from app.main import app
from app.services import catalog, providers
from app.services.events import catalog_experiment, record_catalog_view
from fastapi.testclient import TestClient
from redis import RedisError

client = TestClient(app)


@pytest.mark.parametrize(("path", "status"), [("/", 200), ("/missing", 404)])
def test_response_headers(path: str, status: int) -> None:
    response = client.get(path)
    assert response.status_code == status
    assert response.headers["cache-control"] == "no-store"
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["cross-origin-resource-policy"] == "same-origin"


def test_optional_product_telemetry() -> None:
    with patch("app.services.events.analytics", return_value=None):
        assert not catalog_experiment("synthetic")
        record_catalog_view("synthetic")
    with patch("app.services.events.analytics") as analytics:
        client_mock = analytics.return_value
        client_mock.evaluate_flags.return_value.is_enabled.return_value = True
        assert catalog_experiment("synthetic")
        record_catalog_view("synthetic")
        client_mock.capture.assert_called_once_with(
            "catalog_viewed", distinct_id="synthetic"
        )


def test_catalog_cache() -> None:
    with (
        patch.object(catalog, "cache") as cache,
        patch.object(catalog, "engine") as engine,
    ):
        cache.return_value.get.return_value = b'["Uppal, Hyderabad"]'
        assert client.get("/api/v1/localities").json() == ["Uppal, Hyderabad"]
        engine.assert_not_called()


def test_readiness_failure() -> None:
    with patch("app.api.v1.endpoints.catalog.cache", side_effect=RedisError):
        assert client.get("/api/v1/ready").status_code == 503
        assert client.get("/health").status_code == 200


def test_cache_failure_uses_database() -> None:
    with (
        patch.object(catalog, "cache", side_effect=RedisError),
        patch.object(catalog, "engine"),
        patch.object(catalog, "Session") as session,
    ):
        session.return_value.__enter__.return_value.scalars.return_value = ["Madhapur"]
        assert catalog.localities() == ["Madhapur"]


def test_payments_are_sandbox_only() -> None:
    with (
        patch.object(settings, "razorpay_key_id", "invalid"),
        pytest.raises(RuntimeError),
    ):
        providers.sandbox_payments()
    with (
        patch.object(settings, "razorpay_key_id", "rzp_test_fixture"),
        patch.object(settings, "razorpay_key_secret", "fixture"),
    ):
        assert providers.sandbox_payments().order is not None
