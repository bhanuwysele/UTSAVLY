"""Local integration smoke test for the isolated Compose project."""

import uuid

from app.services.catalog import KEY, cache, localities
from app.services.providers import storage
from app.worker import queue


def main() -> None:
    names = localities(refresh=True)
    if not names or localities() != names:
        raise RuntimeError("Empty or inconsistent database catalog")
    task = queue.send_task("utsav.refresh_catalog")
    if task.get(timeout=40) != len(names) or not cache().exists(KEY):
        raise RuntimeError("Worker or Redis failed")
    s3 = storage()
    bucket = "utsav-test-" + uuid.uuid4().hex
    s3.create_bucket(Bucket=bucket)
    try:
        s3.put_object(Bucket=bucket, Key="probe", Body=b"utsav")
        if s3.get_object(Bucket=bucket, Key="probe")["Body"].read() != b"utsav":
            raise RuntimeError("Storage check failed")
    finally:
        s3.delete_object(Bucket=bucket, Key="probe")
        s3.delete_bucket(Bucket=bucket)
    print(
        f"Verified {len(names)} PostgreSQL localities, Redis, Celery and S3 round trip"
    )


if __name__ == "__main__":
    main()
