# Source checkpoint · 2026-12-21

- **Branch & revision**: `codex/agent-handoff` at `4844a9cf71f66d29d01fd2a03c079fcea63ff8c3` (no upstream configured).
- **Working tree scope**: `503` tracked files, `110` unstaged modified files (`+27,762/-20,859`), `0` staged files, `149` untracked files (`148` pre-existing overlay files plus `docs/ExportBlock-556aeb64-ead2-405b-9e05-e931abd1d366.zip`). `stash@{0}` (`76d96d4`) remains intact.
- **Verified progress**:
  - Restoration verified against `2026-12-21-files.txt` (`258/259` exact SHA-256 matches; `AGENTS.md` committed in `4844a9c`), `5d6033f`, `21eb626`, `389fb51`, and `stash@{0}`.
  - Full static/unit/build suite (`npm.cmd run check`), Compose stack (`stack:up` + `stack:test`), web E2E (`16/16`), Expo Web preview (`6/6`), and PostgreSQL restore rehearsal (`tools/rehearse_postgres.py`) all passed on 2026-12-21.
- **Blocked / remaining**: Physical iOS and Android device verification (`U40`, `U42`, `U43`, `U44`) is blocked on this Windows host (no attached Android device/emulator; no iOS simulator/hardware). Tracker remains `8 Done, 31 Partial, 20 Demo, 2 Missing, 3 Deferred` in `docs/UTSAV-development-checklist.csv`.
