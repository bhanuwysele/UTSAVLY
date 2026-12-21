"""One-time import of durable rehearsal data into an empty PostgreSQL schema."""

import argparse
import sqlite3
from pathlib import Path

from sqlalchemy import MetaData, Table, create_engine, inspect, select

from app.core.config import settings
from app.database.session import engine

# Transient room keys, sessions and verification codes expire at cutover.
TABLES = {
    "rooms": "id,state",
    "accounts": "digest,actor,room",
    "profiles": "actor,verified,device_key",
    "recovery": "account,digest",
    "receipts": "room,actor,version,request",
    "occupied": "room,vendor,day,slot",
    "attachments": "actor,plan,id,name,kind,content",
    "services": "slug,name",
    "directory": "id,profile",
}


def transfer(source: Path) -> None:
    if not settings.account_postgres or settings.app_env != "development":
        raise RuntimeError("Requires a development PostgreSQL target")
    uri = source.resolve().as_uri() + "?mode=ro"
    sqlite = create_engine("sqlite://", creator=lambda: sqlite3.connect(uri, uri=True))
    try:
        with sqlite.connect() as old, engine().begin() as new:
            old.exec_driver_sql("BEGIN")
            if old.exec_driver_sql("PRAGMA integrity_check").scalar() != "ok":
                raise RuntimeError("Source integrity check failed")
            existing = set(inspect(old).get_table_names())
            if not {"rooms", "accounts"} <= existing:
                raise RuntimeError("Missing account tables")
            new.exec_driver_sql("LOCK TABLE rooms IN SHARE ROW EXCLUSIVE MODE")
            source_schema = MetaData()
            target_schema = MetaData()
            for name, columns in TABLES.items():
                dest = Table(name, target_schema, autoload_with=new)
                if new.execute(select(dest).limit(1)).first():
                    raise RuntimeError("Target must be empty")
                if name not in existing:
                    continue
                original = Table(name, source_schema, autoload_with=old)
                query = select(*(original.c[col] for col in columns.split(",")))
                if name == "rooms":
                    accounts = Table("accounts", source_schema, autoload_with=old)
                    query = query.where(original.c.id.in_(select(accounts.c.room)))
                for row in old.execute(query).mappings():
                    new.execute(dest.insert(), dict(row))
            new.exec_driver_sql(
                "SELECT setval(pg_get_serial_sequence('rooms','id'),COALESCE(MAX(id),1),COUNT(*)>0) FROM rooms"
            )
    finally:
        sqlite.dispose()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    transfer(parser.parse_args().source)
