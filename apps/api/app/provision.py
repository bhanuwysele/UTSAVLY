"""Provision a development rehearsal account from the API working directory."""

import argparse
import json

from app.api.v1.endpoints.rehearsal import provision
from app.core.config import settings

if __name__ == "__main__":
    if settings.app_env != "development":
        raise SystemExit("Development only")
    parser = argparse.ArgumentParser()
    parser.add_argument("actor")
    parser.add_argument("--inventory", type=argparse.FileType("r"))
    args = parser.parse_args()
    print(provision(args.actor, json.load(args.inventory) if args.inventory else {}))
