# UTSAV engineering workspace

This workspace includes the application from bhanuwysele/UTSAVLY at `2d8c939`. It keeps the UTSAV engineering configuration and Git history. The import is a snapshot with no upstream sync. See [upstream notes](docs/UPSTREAM.md) for the original project layout.

Start Docker Desktop and run `npm run stack:up` from the root. See [Local development stack](docs/local-stack.md) for service ports, tests and optional credentials.

- `npm run dev:web` starts the Vite website.
- FastAPI is already running on port 8000 in Compose. Use `npm run dev:api` only for host-side development with the API container stopped.
- `npm run dev:mobile` starts Expo for the mobile shell.

Explore and the Expo landing screen share the PostgreSQL-backed locality API. Vendor listings, accounts, quotes and bookings still use web demo data.

Use Node 24, Python 3.13, Git and uv. On a fresh clone run these commands from the repository root.

```sh
npm ci --ignore-scripts
uv sync --locked
python tools/install.py
npx playwright install chromium --only-shell
git config core.hooksPath .githooks
npm run check
npm run stack:up
npm run stack:test
npm run test:e2e
```

The first check runs Ruff, mypy, pytest, Bandit, ESLint, workspace TypeScript checks, the web build, Prettier and Vitest. Playwright starts a local web server to test the home page and also checks a form fixture. CI audits dependencies. Hooks check staged filenames and whitespace, block direct main commits after initialization and run checks before push.

## Codex

Reopen this folder in a trusted Codex session to load project skills and MCP settings. Third-party skills are installed locally from revisions in skills.lock.json. Review upstream changes before replacing them. Project instructions live in AGENTS.md.

Playwright and Chrome DevTools use local packages and isolated sessions. Context7 uses a remote endpoint. Keep private code out of documentation queries. GitHub, Expo, Figma and Sentry entries are disabled until needed. Enable individual entries in .codex/config.toml and sign in through the provider. Prefer the existing GitHub connector when available. Use local Git for version control.

## Release workflow

Install Gitleaks 8.30.1 on PATH before committing. Windows also supports a local copy at `.cache/gitleaks/gitleaks.exe`. The commit hook scans staged content and CI scans Git history. Dependabot checks npm, uv and GitHub Actions weekly.

Create a branch with `git switch -c feat/short-description`. Open a pull request with test evidence. After review, use `python tools/merge.py NUMBER`. It verifies the PR head passed Engineering checks and pins the merge to that commit. Hooks block direct pushes to main in this checkout. GitHub currently allows bypass through the web UI or other clients. Enable server-side protection and require the check job when available.

Tag reviewed releases with semantic versions. Record the previous deployment and database recovery plan before rollout. No deployment runs automatically.
