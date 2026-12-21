from celery import Celery

from app.core.config import settings
from app.services.catalog import localities

queue = Celery("utsav", broker=settings.redis_url, backend=settings.redis_url)
queue.conf.update(
    accept_content=["json"], result_expires=300, task_default_queue="utsav"
)


def refresh_catalog() -> int:
    return len(localities(refresh=True))


queue.task(name="utsav.refresh_catalog")(refresh_catalog)
