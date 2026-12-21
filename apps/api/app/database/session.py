from functools import lru_cache

from sqlalchemy import Engine, create_engine

from app.core.config import settings


@lru_cache
def engine() -> Engine:
    if not settings.database_url:
        raise RuntimeError("DATABASE_URL required")
    return create_engine(
        settings.database_url, pool_pre_ping=True, connect_args={"connect_timeout": 4}
    )
