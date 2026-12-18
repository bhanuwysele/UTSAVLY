# UTSAVLY API (`apps/api`)

Python FastAPI backend service for the UTSAVLY monorepo.

## Structure

```text
apps/api/
├── app/
│   ├── api/v1/endpoints/   # Versioned API route handlers
│   ├── core/               # Application settings and security config
│   ├── models/             # Database models (future)
│   ├── schemas/            # Pydantic request/response schemas
│   ├── services/           # Business logic layer
│   ├── repositories/       # Data access layer
│   ├── database/           # Database connection & session management
│   ├── utils/              # Shared backend utilities
│   └── main.py             # FastAPI application entrypoint
├── tests/                  # Pytest test suite
├── requirements.txt
└── .env.example
```

## Setup & Run

```bash
cd apps/api
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

## Health Check

- `GET /health`
- `GET /api/v1/health`

## Tests

```bash
pytest
```
