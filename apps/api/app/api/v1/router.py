from fastapi import APIRouter

from app.api.v1.endpoints import account_tools, catalog, health, rehearsal
from app.core.config import settings
from app.import_catalog import directory

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(catalog.router)


if settings.app_env == "development":
    api_router.get("/directory")(directory)
    api_router.include_router(rehearsal.router)
    api_router.include_router(account_tools.router)
