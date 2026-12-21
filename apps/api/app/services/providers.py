from functools import lru_cache
from typing import Any

import boto3
import razorpay
from posthog.client import Client

from app.core.config import settings


def storage() -> Any:
    if (
        not settings.s3_endpoint
        or not settings.s3_access_key
        or not settings.s3_secret_key
    ):
        raise RuntimeError("Local S3 settings are missing")
    return boto3.client(
        "s3",
        region_name="us-east-1",
        endpoint_url=settings.s3_endpoint,
        aws_access_key_id=settings.s3_access_key,
        aws_secret_access_key=settings.s3_secret_key,
    )


def sandbox_payments() -> Any:
    if (
        not settings.razorpay_key_id.startswith("rzp_test_")
        or not settings.razorpay_key_secret
    ):
        raise RuntimeError("Razorpay sandbox credentials required")
    return razorpay.Client(
        auth=(settings.razorpay_key_id, settings.razorpay_key_secret)
    )


@lru_cache
def analytics() -> Client | None:
    if not settings.posthog_key:
        return None
    return Client(settings.posthog_key, host=settings.posthog_host)
