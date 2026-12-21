# Portable setup

Use the repository root. Preserve the working environment. On a complete clean copy follow README.md, package-lock.json, uv.lock and skills.lock.json. CI uses Node 24, Python 3.13 and uv. Run `npm ci --ignore-scripts`, `uv sync --locked`, inspect and run `python tools/install.py`, then `npx playwright install chromium --only-shell`. Verify `git config core.hooksPath` is .githooks and Gitleaks is installed. Avoid reinstalling over ongoing work.

## Antigravity

Reviewed Google's [discovery rules](https://antigravity.google/docs/customization-discovery/) and [MCP configuration](https://antigravity.google/docs/mcp/) on 2026-12-21. Open only the intended workspace. Inspect .agents/hooks.json (Windows-specific Impeccable commands) and skills before trust. Restricted Mode can block execution. Confirm root AGENTS.md is read explicitly and .agents/skills/*/SKILL.md is discovered. Some skills are local only. Retain .agent, .gemini, .cursor and .devin integrations separately.

.agents/mcp_config.json maps active .codex/config.toml entries to mcpServers. Context7 uses Streamable HTTP, no credential copied. Playwright and Chrome DevTools use local Node CLIs, isolated headless sessions and no account. Launch from repo root. If relative paths fail, configure absolute CLI paths locally outside version control. Refresh MCP servers and check tool discovery before use. IDE/store and app discovery can differ. Avoid duplicate global entries.

Disabled entries omitted. Enable individually only when needed and authenticate afresh in the target client. GitHub https://api.githubcopilot.com/mcp/, Expo https://mcp.expo.dev/mcp, Sentry https://mcp.sentry.dev/mcp and Figma https://mcp.figma.com/mcp require separate authorization for private resources. Use provider sign-in or a supported local secret store. Context7 may require separate credentials for higher quotas. No host plugin sessions, Graphify or graft access transferred. Use git grep plus filesystem search including untracked files if indexes are unavailable.

## Gates

.github/workflows/check.yml in the overlay runs history secret scan, locked installs, checks, Chromium, Compose verification, E2E, teardown and dependency audits on push/PR. Verify the target branch actually contains it. Use PR review and `python tools/merge.py NUMBER` only after all gates. Production requires explicit approval.
