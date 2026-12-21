# UTSAV engineering

Use Antialgorithm for open creative choices such as invitation concepts and event-page layouts. Preserve approved branding, accessibility and established controls. Before running its scripts, set `ANTIALGORITHM_HISTORY` to the absolute path of `.cache/antialgorithm/history.jsonl` under this repository. Save only abstract design choices, never customer or event details.

Use pull requests and `python tools/merge.py NUMBER` for reviewed merges to main. Never bypass hooks or merge with missing, pending or failed checks.

Read existing code and lockfiles first. Verify version-specific APIs. Define acceptance criteria, failure cases and a small implementation plan. Use the relevant utsav-* skill in .agents/skills. Keep web and Expo clients on one shared API. Prefer a modular FastAPI backend. Keep authorization and pricing authoritative on the server.

Use synthetic data and sandbox payments. Never commit credentials, expose customer details in logs, suppress errors, disable tests or ship placeholder workflows. Test tenant boundaries, duplicate callbacks, concurrent slot reservations and recovery after lost connections.

Work on focused branches. Preserve unrelated edits. Use Conventional Commits. Never force push main. Run npm run check and affected integration and end-to-end tests. Review the diff, permissions, migration safety, accessibility and performance. Document evidence and untested paths. Require green CI and review before merge, and explicit approval before production deployment.

## Continuity for every AI coding agent

Before work, read docs/agent-memory/HANDOFF.md and the project memory it indexes. Inspect git status -sb -uall, git diff, git diff --cached, git branch -vv and git log -10 --oneline. Check local session notes and confirm the expected workspace is present. Preserve unfinished work, continue existing implementations and follow all engineering standards above.

Record architecture choices, rationale and rejected alternatives in DECISIONS.md and new defects with reproduction and risk in KNOWN_ISSUES.md. Review the complete change and run relevant checks before claiming completion. Update docs/UTSAV-development-checklist.csv only from verified implementation with evidence. Record failed, blocked and untested paths in TEST_EVIDENCE.md.

After every development session, even if interrupted or blocked, refresh CURRENT_STATE.md, NEXT_TASKS.md and HANDOFF.md with branch, source revision, dirty scope, verified progress and the next acceptance test. Add a dated sanitized note under sessions/. Never copy raw agent logs, private data or credentials into memory.
