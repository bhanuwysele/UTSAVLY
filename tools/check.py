import os
import subprocess
from pathlib import Path

bin_dir = Path(".venv/Scripts" if os.name == "nt" else ".venv/bin")
for cmd in [
    "ruff check .",
    "ruff format --check .",
    "mypy tools tests apps/api/app",
    "pytest -q",
    "bandit -q -r apps/api/app",
    "bandit -q -r tools -s B404,B603,B607",
]:
    tool, *args = cmd.split()
    subprocess.run([str(bin_dir / tool), *args], check=True)
for task in ["lint", "typecheck", "format", "test"]:
    subprocess.run(["npm.cmd" if os.name == "nt" else "npm", "run", task], check=True)
