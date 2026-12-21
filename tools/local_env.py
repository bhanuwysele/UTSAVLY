"""Create local-only credentials without overwriting a developer's configuration."""

import secrets
from pathlib import Path

web = Path("apps/web/.env.local")
if not web.exists():
    web.write_text("VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1\n")
target = Path(".env.stack")
if not target.exists():
    password = secrets.token_hex(24)
    with target.open("x", encoding="utf-8") as out:
        out.write(
            f"POSTGRES_PASSWORD={password}\n"
            f"DATABASE_URL=postgresql+psycopg://utsav:{password}@127.0.0.1:55432/utsav\n"
            "REDIS_URL=redis://127.0.0.1:56379/0\n"
            "S3_ENDPOINT=http://127.0.0.1:59000\n"
            "S3_ACCESS_KEY=utsavlocal\n"
            f"S3_SECRET_KEY={secrets.token_hex(24)}\n"
        )
    print("Created .env.stack for local development")
