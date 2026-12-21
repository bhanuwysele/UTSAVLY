"""Public development directory. Import a reviewed projection as one transaction."""

import json
from pathlib import Path
from typing import Any

from app.api.v1.endpoints import rehearsal
from app.core.config import settings
from app.database.accounts import Store, transaction


def migrate(db: Store) -> None:
    data = json.loads(
        Path(__file__).with_name("catalog.json").read_text(encoding="utf8")
    )
    categories = {c["slug"]: c["name"] for c in data["categories"]}
    if not categories or not data["listings"]:
        raise ValueError("Empty directory")
    db.execute(
        "CREATE TABLE IF NOT EXISTS services(slug TEXT PRIMARY KEY,name TEXT NOT NULL)"
    )
    db.execute(
        "CREATE TABLE IF NOT EXISTS directory(id TEXT PRIMARY KEY,profile TEXT NOT NULL)"
    )
    db.execute("DELETE FROM directory")
    db.execute("DELETE FROM services")
    db.executemany("INSERT INTO services(slug,name) VALUES (?,?)", categories.items())
    for listing in data["listings"]:
        if (
            listing["category"] not in categories
            or listing["verificationStatus"] != "approved"
            or {"phone", "email", "kycDetails", "address"} & listing.keys()
        ):
            raise ValueError("Expected approved public profiles")
        db.execute(
            "INSERT INTO directory(id,profile) VALUES (?,?)",
            (listing["id"], json.dumps(listing)),
        )


def directory() -> dict[str, Any]:
    with transaction(rehearsal.DB) as db:
        if (
            db.postgres and not db.execute("SELECT 1 FROM directory LIMIT 1").fetchone()
        ) or (
            not db.postgres
            and not db.execute(
                "SELECT 1 FROM sqlite_master WHERE name='directory'"
            ).fetchone()
        ):
            migrate(db)
        return {
            "categories": [
                {"slug": slug, "name": name}
                for slug, name in db.execute(
                    "SELECT slug,name FROM services ORDER BY rowid"
                )
            ],
            "listings": [
                json.loads(row[0])
                for row in db.execute("SELECT profile FROM directory ORDER BY rowid")
            ],
        }


if __name__ == "__main__":
    if settings.app_env != "development":
        raise SystemExit("Synthetic development catalog only")
    with transaction(rehearsal.DB) as connection:
        migrate(connection)
