# Risks and reproduction

1. `git merge-base 389fb51 21eb626` returned no common base. A PR directly between these histories may be impossible. Compare files against both refs and the stash including its third parent. No reset, stash pop or bulk overwrite.
2. Read apps/api/app/api/v1/router.py with APP_ENV outside development. Account and rehearsal routes are deliberately absent. Treat simulated roles, recovery providers, local queues and attachments as development-only until access isolation, retention and revocation are verified. No production security certification.
3. Read 0002_accounts.py before migration. Occupancy is scoped to room/vendor/day/slot. Test concurrent claims within a room and confirm intended isolation across rooms. Target database revision unknown. Inspect Alembic current and heads on a disposable target before upgrading. Never infer a live pending migration from source alone.
4. docs/nonfinancial-verification.md records Windows Ninja path overflow and the temporary shorter build workaround (Ninja 1.12.1, CMAKE_OBJECT_PATH_MAX=290). Keep debug settings out of release builds. iOS physical runs and OS-selected worker timing remain open.
5. Git ignores local setup and generated data. Missing tools or stale graph results can hide working-tree code. Recheck files directly. Vite emitted a chunk-size warning. Measure bundles before changing splitting.
