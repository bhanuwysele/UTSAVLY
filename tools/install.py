import json
import shutil
import subprocess
import tempfile
from pathlib import Path

root = Path(".agents/skills")
lock = Path("skills.lock.json")
with tempfile.TemporaryDirectory() as temp:
    cache = Path(temp)
    records = json.loads(lock.read_text())
    for key, record in records.items():
        source = cache / key
        if not source.exists():
            subprocess.run(["git", "init", "-q", str(source)], check=True)
            subprocess.run(
                ["git", "fetch", "--depth=1", record["url"], record["rev"]],
                cwd=source,
                check=True,
            )
            subprocess.run(
                ["git", "checkout", "--detach", "FETCH_HEAD"], cwd=source, check=True
            )
        for name, path in record["skills"].items():
            if not (root / name).exists():
                shutil.copytree(
                    source / path, root / name, ignore=shutil.ignore_patterns(".git")
                )
                if (source / "LICENSE").exists():
                    shutil.copy2(source / "LICENSE", root / name / "LICENSE.upstream")
