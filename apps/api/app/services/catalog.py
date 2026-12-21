import json
import logging
from functools import lru_cache

from redis import Redis, RedisError
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database.session import engine
from app.models.locality import Locality

KEY = "utsav:localities:v1"
log = logging.getLogger(__name__)


@lru_cache
def cache() -> Redis:
    return Redis.from_url(
        settings.redis_url, socket_timeout=2, socket_connect_timeout=2
    )


def localities(*, refresh: bool = False) -> list[str]:
    if not refresh:
        try:
            raw = cache().get(KEY)
            if isinstance(raw, (bytes, str)):
                names = json.loads(raw)
                if isinstance(names, list) and all(isinstance(n, str) for n in names):
                    return names
        except (RedisError, ValueError):
            log.warning("Catalog cache unavailable, reading database")
    with Session(engine()) as session:
        result = list(session.scalars(select(Locality.name).order_by(Locality.id)))
    try:
        cache().set(KEY, json.dumps(result), ex=300)
    except RedisError:
        log.warning("Catalog cache write unavailable")
    return result
