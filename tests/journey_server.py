"""Isolate Playwright accounts and inventory from the operator's database."""

import os
from pathlib import Path

from app.api.v1.endpoints import rehearsal
from app.main import app

rehearsal.DB = Path(".cache") / ("journey-" + os.environ["JOURNEY_RUN"] + ".sqlite3")

if __name__ == "__main__":
    import json

    print(
        json.dumps(
            [
                rehearsal.provision(role, {})
                for role in ("Customer/test", "Vendor/music", "Reviewer")
            ]
        )
    )

__all__ = ["app"]
