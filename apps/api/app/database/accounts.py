"""Keep the development SQLite fixture and PostgreSQL on one transaction boundary."""

import sqlite3
from collections.abc import Iterable, Iterator
from contextlib import closing, contextmanager
from pathlib import Path
from typing import Any

from sqlalchemy import Connection
from sqlalchemy.exc import IntegrityError

from app.core.config import settings
from app.database.session import engine

CONSTRAINT_ERRORS = (sqlite3.IntegrityError, IntegrityError)


class Store:
    def __init__(self, connection: Connection | sqlite3.Connection):
        self.connection = connection
        self.postgres = isinstance(connection, Connection)

    def execute(self, sql: str, params: tuple[Any, ...] = ()) -> Any:
        if isinstance(self.connection, Connection):
            return self.connection.exec_driver_sql(
                sql.replace("?", "%s"), tuple(params)
            )
        return self.connection.execute(sql, params)

    def executemany(self, sql: str, values: Iterable[tuple[Any, ...]]) -> None:
        rows = list(values)
        if not rows:
            return
        if isinstance(self.connection, Connection):
            self.connection.exec_driver_sql(sql.replace("?", "%s"), rows)
        else:
            self.connection.executemany(sql, rows)


@contextmanager
def transaction(path: Path, *, write: bool = True) -> Iterator[Store]:
    if settings.account_postgres:
        with engine().begin() as connection:
            # The rehearsal updates one shared market snapshot per transaction.
            if write:
                connection.exec_driver_sql(
                    "LOCK TABLE rooms IN SHARE ROW EXCLUSIVE MODE"
                )
            yield Store(connection)
    else:
        path.parent.mkdir(exist_ok=True)
        with closing(sqlite3.connect(path)) as db, db:
            db.execute("BEGIN IMMEDIATE" if write else "BEGIN")
            yield Store(db)
