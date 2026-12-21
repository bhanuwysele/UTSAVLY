import json
import tomllib
from pathlib import Path


def test_mcp_paths() -> None:
    servers = tomllib.loads(Path(".codex/config.toml").read_text())["mcp_servers"]
    for server in servers.values():
        if "command" in server:
            assert Path(server["args"][0]).is_file()
            assert "--isolated" in server["args"]
        else:
            assert server["url"].startswith("https://")


def test_local_skills() -> None:
    files = list(Path(".agents/skills").glob("utsav-*/SKILL.md"))
    assert len(files) >= 14
    for file in files:
        assert f"name: {file.parent.name}" in file.read_text(encoding="utf8")


def test_sources() -> None:
    for source in json.loads(Path("skills.lock.json").read_text()).values():
        assert len(source["rev"]) == 40
        assert source["url"].startswith("https://github.com/")
        assert source["skills"]
