# Verification ledger · 2026-12-21

## Fresh local results on `codex/agent-handoff` (`4844a9c`)

- **Manifest & source restoration**: `258/259` SHA-256 hashes in [2026-12-21-files.txt](sessions/2026-12-21-files.txt) matched byte-for-byte (`0` missing; `AGENTS.md` committed in `4844a9c`). Compared working tree against `5d6033f` and `21eb626` (`262/263` files present; `apps/mobile/catalog.json` was intentionally moved to `apps/api/app/catalog.json`, confirmed in `stash@{0}` `76d96d4`). `git diff 389fb51 -- apps` confirmed `101` files (`+16,332/-12,932`) preserving upstream UI with the engineering overlay.
- **`npm.cmd run check`**: Passed — Ruff, format (465 files), mypy (39 source files), pytest (29 passed), Bandit, ESLint, workspace `tsc --noEmit` (root, `packages/shared`, `apps/mobile`), Vite web build (chunk-size warning remains), Prettier, and Vitest (26 passed in 8 files, including `tests/background.test.ts` and `tests/native-sync.test.ts`).
- **`npm.cmd run stack:up` + `npm.cmd run stack:test`** (`COMPOSE_PROJECT_NAME=utsav-verify`): Built and started PostgreSQL 17, Redis, Moto S3, Mailpit, Alembic migrations, FastAPI, and Celery worker. Passed `Verified 12 PostgreSQL localities, Redis, Celery and S3 round trip`. Torn down cleanly via `npm.cmd run stack:down`.
- **`npm.cmd run test:e2e`**: Passed all **16** Playwright tests (`accounts`, `browser`, `catalog`, `design`, `discovery`, `home`, `planning`, `profiles`, `workspace`).
- **`npm.cmd run test:mobile:preview`**: Passed all **6** Expo Web Playwright tests (`tests/mobile.pw.ts`), including cross-client planner edit exchange and offline draft conflict preservation between Expo Web and Vite Web.
- **`uv run python tools/rehearse_postgres.py`** (`U11a`): Passed (`PASS failed upgrade rollback, downgrade/re-upgrade, SQLite import, PostgreSQL restore, all tables, slot uniqueness and sign-in`).

## Blocked / unverified on this Windows host

- **Physical iOS & Android hardware**: `adb devices` showed no attached Android device or running emulator; no iOS simulator or attached iPhone is available on Windows. Maestro `2.14.0` CLI is present at `.cache/maestro-cli/maestro/bin/maestro.bat`.
- **Untested paths**: Physical iOS device recovery (`infrastructure/mobile-recovery-*.yaml`), spontaneous OS background sync delivery without forced `jobscheduler`, physical biometric hardware prompts, production release gates, load/security scans (`test:load`, `test:semgrep`, `test:trivy`, `test:zap`), and paused payment flows (`U34`–`U36`).
