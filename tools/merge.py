"""Merge a reviewed PR only after the exact head passed Engineering checks."""

import json
import subprocess
import sys


def gh(*args: str) -> str:
    return subprocess.check_output(["gh", *args], text=True).strip()


number = str(int(sys.argv[1]))
pr = json.loads(
    gh("pr", "view", number, "--json", "baseRefName,headRefOid,state,isDraft")
)
if pr["state"] != "OPEN" or pr["isDraft"] or pr["baseRefName"] != "main":
    sys.exit("Expected an open, ready pull request targeting main.")
sha = pr["headRefOid"]
runs = json.loads(
    gh(
        "run",
        "list",
        "--workflow",
        "check.yml",
        "--event",
        "pull_request",
        "--commit",
        sha,
        "--json",
        "conclusion,databaseId",
        "--limit",
        "1",
    )
)
if not runs or runs[0]["conclusion"] != "success":
    sys.exit("Engineering checks missing, pending or failed.")
jobs = json.loads(gh("run", "view", str(runs[0]["databaseId"]), "--json", "jobs"))[
    "jobs"
]
if not any(job["name"] == "check" and job["conclusion"] == "success" for job in jobs):
    sys.exit("Required check did not pass.")
print(gh("pr", "merge", number, "--squash", "--match-head-commit", sha))
