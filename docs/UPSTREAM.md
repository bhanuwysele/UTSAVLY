# UTSAVLY Monorepo

**UTSAVLY** is an all-in-one event discovery, planning, vendor marketplace, and celebration management platform.

This repository is organized as a scalable monorepo housing the web frontend, Python FastAPI backend, React Native mobile application, shared TypeScript package, documentation, and infrastructure configuration.

## Architecture & Folder Structure

```text
UTSAVLY/
├── apps/
│   ├── web/                # Existing React + TypeScript + Vite + Tailwind CSS web app
│   ├── api/                # Python FastAPI backend service
│   └── mobile/             # React Native + Expo + Expo Router mobile app (Android & iOS)
├── packages/
│   └── shared/             # Platform-independent TypeScript types and constants
├── docs/                   # Product and design documentation (PRODUCT.md, DESIGN.md)
├── infrastructure/         # Deployment and infrastructure configurations
├── .gitignore
├── package.json            # Root npm workspaces configuration and scripts
└── README.md
```

## Applications & Packages

| Workspace / Directory | Stack                                        | Purpose                                                |
| --------------------- | -------------------------------------------- | ------------------------------------------------------ |
| `apps/web`            | React 19, TypeScript, Vite 6, Tailwind CSS 4 | Customer, Vendor, Organizer, and Admin web application |
| `apps/api`            | Python, FastAPI, Pydantic, Uvicorn           | REST API backend (clean layered architecture)          |
| `apps/mobile`         | React Native, Expo, Expo Router, TypeScript  | Native Android & iOS mobile application                |
| `packages/shared`     | TypeScript                                   | Shared domain types and constants for web & mobile     |
| `docs`                | Markdown                                     | Product requirements and design system docs            |
| `infrastructure`      | Config                                       | Future Docker, CI/CD, and cloud deployment files       |

## Installation

### 1. JavaScript Workspaces (`apps/web`, `apps/mobile`, `packages/shared`)

```bash
npm install
```

### 2. Python Backend (`apps/api`)

Python dependencies are managed separately from npm workspaces:

```bash
cd apps/api
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

## Running Each Application

### Web Application (`apps/web`)

```bash
npm run dev:web       # Start Vite dev server
npm run build:web     # Typecheck and build for production
npm run preview:web   # Preview production build
```

### Backend API (`apps/api`)

With the Python virtual environment activated:

```bash
npm run dev:api
# or directly:
# uvicorn app.main:app --reload --port 8000 --app-dir apps/api
```

Health check endpoints:

- `GET http://localhost:8000/health`
- `GET http://localhost:8000/api/v1/health`

### Mobile Application (`apps/mobile`)

```bash
npm run dev:mobile    # Start Expo development server
```

### Tests & Typechecks

```bash
npm run test:api          # Run FastAPI pytest suite
npm run typecheck:shared  # Typecheck packages/shared
npm run typecheck:mobile  # Typecheck apps/mobile
npm run build:web         # Typecheck & build apps/web
```

## Environment Configuration

Each application maintains its own `.env` file (excluded from Git) based on its `.env.example`:

- `apps/web/.env.example`
- `apps/api/.env.example`
- `apps/mobile/.env.example`

## Future Integration Architecture

- **Web & Mobile -> API**: Both `apps/web` and `apps/mobile` will consume the versioned REST API at `/api/v1` served by `apps/api`.
- **Shared Contracts**: `packages/shared` provides common TypeScript types and constants shared across `apps/web` and `apps/mobile`, while `apps/api` maintains Pydantic schemas and database models in Python.
