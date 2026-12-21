# UTSAV local development

Use Node 24, Python 3.13, uv and Docker Desktop with Linux containers. Run commands from the repository root. This configuration is for a developer machine with synthetic data.

## Start and stop

1. Install dependencies with `npm ci --ignore-scripts` and `uv sync --locked`. Install Chromium with `npx playwright install chromium --only-shell`.
2. Run `npm run stack:up`. It creates ignored `.env.stack` and `apps/web/.env.local` files if absent, builds the API image, starts dependencies, applies Alembic migrations and starts the API and worker. Existing env files take precedence over regeneration. Keep the generated database credential with its volume.
3. Run `npm run stack:test`. This checks database reads, Redis caching, a Celery refresh task and a temporary S3 bucket round trip. The test removes its own object and bucket.
4. Start `npm run dev:web` and open [Explore](http://localhost:5173/explore). In another terminal use `npm run dev:mobile` for Expo. Open [FastAPI docs](http://127.0.0.1:8000/docs).
5. Stop with `npm run stack:down`. PostgreSQL and Redis use named volumes. Moto storage is ephemeral. Restart after Python changes with `npm run stack:up`.

| Local component | Host address or command       | Scope                                                                                                                       |
| --------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| FastAPI         | 127.0.0.1:8000                | /health and /api/v1/health for liveness, /api/v1/ready for database and cache readiness, /api/v1/localities for the catalog |
| PostgreSQL 17   | 127.0.0.1:55432               | SQLAlchemy and psycopg, 12 seeded Hyderabad localities                                                                      |
| Redis 7.4       | 127.0.0.1:56379               | Five-minute cache, Celery queue and short-lived results. Cache failure falls back to PostgreSQL.                            |
| S3 emulator     | 127.0.0.1:59000               | boto3 against Moto. No real AWS account. No durable user uploads.                                                           |
| React clients   | Vite on 5173 and Expo on 8081 | Shared fetch client, TanStack Query and Zustand. Web layout selection and mobile list expansion are local preferences.      |

The catalog is a working integration example. Accounts, vendors, booking and payment screens still use demo state. The existing React Router site stays on Vite. Revisit Next.js only if public search requirements justify a routing and rendering migration.

## Development workflows

- Host-side reload · `docker compose --env-file .env.stack stop api`, then `npm run dev:api`. Keep the worker and data services running. Stop the host API before restarting Compose.
- Migrations · Import new SQLAlchemy models into Alembic metadata, run `uv run alembic revision --autogenerate -m "description"`, inspect both directions, then `npm run db:upgrade` and `uv run alembic check`. Test rollback on disposable data only. Rebuild containers after schema or worker changes.
- Browser · The web env file sets VITE_API_BASE_URL to http://127.0.0.1:8000/api/v1. Without this setting the Explore filter retains its original fixture mode. An API error in connected mode offers retry.
- Android · With a local emulator or USB device and Metro running, use `adb reverse tcp:8000 tcp:8000` and `adb reverse tcp:8081 tcp:8081`. iOS Simulator can use loopback on its Mac host. For a physical device use an authorized development tunnel and set EXPO_PUBLIC_API_BASE_URL. Never put secrets in client environment variables.
- Maestro · Install the official CLI (tested CLI version 2.14.0). For an installed development build, run `maestro test -e APP_ID=your.installed.app.id infrastructure/mobile-smoke.yaml`. The local Windows binary is under `.cache/maestro-cli/maestro/bin/maestro.bat`. Set APP_ID to the native build, not the Expo project slug.

## Verification

| Command                | Purpose                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| `npm run check`        | Static checks, unit tests, workspace types and web build                                         |
| `npm run test:e2e`     | Chromium form, homepage and live Explore catalog. Start the stack first.                         |
| `npm run test:load`    | Small local k6 smoke test against the catalog. No production capacity claim.                     |
| `npm run test:semgrep` | Offline API rules for SQL interpolation and disabled TLS verification                            |
| `npm run test:trivy`   | Offline source secret and Dockerfile configuration checks. Dependency audits run separately.     |
| `npm run test:zap`     | Passive baseline on the isolated development API. Review warnings, including local HTTP headers. |

The local ZAP baseline recorded 67 passes, zero failures and one warning (10049, Non-Storable Content). ZAP exits with code 2 for warnings. The API defaults to `Cache-Control: no-store` to keep responses out of browser and proxy caches. The catalog still uses Redis on the server. Review new alerts separately.

GitHub Actions builds the stack, checks the worker and storage, runs browser tests and stops the stack. The load, mobile and security container checks are on demand. No release job is configured.

## Optional providers

External calls are off by default. For Compose, supply only development values through the shell or ignored `.env.stack`. The host API also reads a root `.env`. Recreate services after changing values. Do not commit, print or share resolved Compose settings.

- **Razorpay** · RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET enable a test-only SDK factory. Live keys are rejected. No order, webhook or settlement feature is implemented.
- **Sentry and OpenTelemetry** · SENTRY_DSN enables API error reporting. TRACE_ENDPOINT takes the complete HTTP OTLP traces URL. The API instruments requests locally and exports only when configured. Review redaction before enabling either.
- **PostHog** · POSTHOG_KEY enables backend analytics and feature flag helpers. Call only for consented pseudonymous IDs. No tracking or flag service is contacted by default.
- **Notifications** · Expo Notifications is installed and registered as a native plugin. The registration helper requires explicit opt-in and an Expo project ID. Configure FCM and APNs credentials through the native build service before testing delivery on a device. Token registration on the backend and message delivery remain future features.

Protect the local machine. The Compose ports are loopback-only, Redis is intended for this trusted development environment, and the storage emulator does not enforce production IAM. Use separate accounts and infrastructure for any future staging or production work.
