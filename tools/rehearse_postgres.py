"""Run with the project Python from repo root. No host volumes or pre-existing DB."""

import os
import secrets
import subprocess
import sys
import tempfile
import time
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path("apps/api").resolve()))

from alembic import command
from alembic.config import Config
from app.api.v1.endpoints import rehearsal as api
from app.api.v1.endpoints.account_tools import save_file
from app.core.config import settings
from app.database.session import engine
from app.import_catalog import directory
from app.migrate_accounts import TABLES, transfer
from sqlalchemy import MetaData, Table, select
from sqlalchemy.exc import IntegrityError, ProgrammingError


def docker(*args: str) -> str:
    return subprocess.check_output(["docker", *args], text=True, timeout=180).strip()


def run(container: str, password: str) -> None:
    port = docker("port", container, "5432/tcp").split(":")[-1]

    def use(database: str) -> None:
        if engine.cache_info().currsize:
            engine().dispose()
            engine.cache_clear()
        settings.database_url = (
            f"postgresql+psycopg://postgres:{password}@127.0.0.1:{port}/{database}"
        )

    for _ in range(60):
        if (
            subprocess.run(
                [
                    "docker",
                    "exec",
                    container,
                    "pg_isready",
                    "-h",
                    "127.0.0.1",
                    "-U",
                    "postgres",
                ],
                check=False,
                capture_output=True,
            ).returncode
            == 0
        ):
            break
        time.sleep(1)
    else:
        raise RuntimeError("Database startup timed out")
    for db in ("origin", "restored"):
        docker("exec", container, "createdb", "-U", "postgres", db)
    use("origin")
    config = Config("alembic.ini")
    command.upgrade(config, "0001_localities")
    with engine().begin() as c:
        c.exec_driver_sql("CREATE TABLE occupied (id integer)")
    try:
        command.upgrade(config, "head")
    except ProgrammingError:
        with engine().begin() as c:
            if not (c.exec_driver_sql("SELECT to_regclass('rooms')").scalar() is None):
                raise RuntimeError("Failed upgrade left the rooms table behind")
            if not (
                c.exec_driver_sql("SELECT version_num FROM alembic_version").scalar()
                == "0001_localities"
            ):
                raise RuntimeError("Failed upgrade changed the schema version")
            c.exec_driver_sql("DROP TABLE occupied")
    else:
        raise RuntimeError("Expected an upgrade collision")
    command.upgrade(config, "head")
    command.downgrade(config, "0001_localities")
    command.upgrade(config, "head")
    with tempfile.TemporaryDirectory() as tmp:
        settings.app_env = "development"
        settings.account_postgres = False
        api.DB = Path(tmp) / "synthetic.db"
        key = "Bearer " + api.provision("Customer/restore", {})
        token = "Bearer " + api.login(key)["token"]
        event = api.Ceremony(
            event="restore", id="run", name="Synthetic dinner", date=date(2099, 1, 1)
        )
        api.view(api.Change(version=0, command="", ceremony=event), token)
        save_file(token, api.plan_id(("restore", "run")), "proof.txt", b"synthetic")
        directory()
        settings.account_postgres = True
        transfer(api.DB)
        session = "Bearer " + api.login(key)["token"]
        if not (
            "Synthetic dinner"
            in str(api.view(api.Change(command="", version=0), session)["lines"])
        ):
            raise RuntimeError("Imported customer cannot see the synthetic dinner")
        api.provision("Vendor/restore", {"2099-01-01": 1200})
        api.start()
        with engine().begin() as c:
            c.exec_driver_sql(
                "INSERT INTO occupied VALUES (1,'Vendor/restore','2099-01-01',1)"
            )

        def snapshot() -> dict[str, list[tuple[str, ...]]]:
            with engine().connect() as c:
                return {
                    table: sorted(
                        tuple(str(x) for x in row)
                        for row in c.execute(
                            select(Table(table, MetaData(), autoload_with=c))
                        )
                    )
                    for table in [
                        *TABLES,
                        "localities",
                        "alembic_version",
                        "actors",
                        "sessions",
                        "challenges",
                    ]
                }

        before = snapshot()
        docker(
            "exec",
            container,
            "pg_dump",
            "-U",
            "postgres",
            "-Fc",
            "-f",
            "/var/lib/postgresql/data/test.dump",
            "origin",
        )
        docker(
            "exec",
            container,
            "pg_restore",
            "-U",
            "postgres",
            "--exit-on-error",
            "--single-transaction",
            "-d",
            "restored",
            "/var/lib/postgresql/data/test.dump",
        )
        use("restored")
        if snapshot() != before:
            raise RuntimeError("Restored data mismatch")
        try:
            with engine().begin() as c:
                c.exec_driver_sql(
                    "INSERT INTO occupied VALUES (1,'Vendor/restore','2099-01-01',1)"
                )
        except IntegrityError:
            pass
        else:
            raise RuntimeError("Slot uniqueness was lost")
        if not (
            "Synthetic dinner"
            in str(
                api.view(
                    api.Change(command="", version=0),
                    "Bearer " + api.login(key)["token"],
                )["lines"]
            )
        ):
            raise RuntimeError("Restored customer cannot see the synthetic dinner")
        print(
            "PASS failed upgrade rollback, downgrade/re-upgrade, SQLite import, PostgreSQL restore, all tables, slot uniqueness and sign-in"
        )


if __name__ == "__main__":
    secret = secrets.token_hex(24)
    os.environ["POSTGRES_PASSWORD"] = secret
    image = next(
        line.split("image: ")[1]
        for line in Path("compose.yaml").read_text().splitlines()
        if "image: postgres:" in line
    )
    cid = docker(
        "run",
        "--rm",
        "-d",
        "--tmpfs",
        "/var/lib/postgresql/data",
        "-p",
        "127.0.0.1::5432",
        "-e",
        "POSTGRES_PASSWORD",
        image,
    )
    try:
        run(cid, secret)
    finally:
        docker("stop", cid)
