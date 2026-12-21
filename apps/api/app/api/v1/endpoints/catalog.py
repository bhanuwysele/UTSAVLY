from fastapi import APIRouter, HTTPException
from redis import RedisError
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database.session import engine
from app.models.locality import Locality
from app.services.catalog import cache, localities

router = APIRouter()


@router.get("/localities")
def list_localities() -> list[str]:
    try:
        return localities()
    except (RuntimeError, SQLAlchemyError) as exc:
        raise HTTPException(503, "Catalog temporarily unavailable") from exc


@router.get("/ready")
def ready() -> dict[str, str]:
    try:
        cache().ping()
        with Session(engine()) as session:
            session.execute(select(Locality.id).limit(1))
    except (RedisError, RuntimeError, SQLAlchemyError) as exc:
        raise HTTPException(503, "Dependencies unavailable") from exc
    return {"status": "ready"}
