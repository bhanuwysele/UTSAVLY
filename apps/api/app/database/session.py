"""Database connection and session management placeholder.

Prepared for future SQLAlchemy / async database integration once data models
are finalized.
"""

from app.core.config import settings


def get_database_url() -> str:
    """Return the configured database URL."""
    return settings.database_url
