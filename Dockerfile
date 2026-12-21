FROM ghcr.io/astral-sh/uv:latest@sha256:63f073253f2826c7776cfd6072c08003422c4ada0ed87c7edc734ad2358f2c7f AS uv
FROM python:3.13-slim@sha256:168d3a5d10f2152f8e8d77b6843ac82c22a846cfefeef7afdf9aa630404e82a7
COPY --from=uv /uv /usr/local/bin/uv
WORKDIR /srv
COPY pyproject.toml uv.lock ./
RUN --mount=type=cache,target=/root/.cache/uv UV_CONCURRENT_DOWNLOADS=3 UV_HTTP_CONNECT_TIMEOUT=60 UV_HTTP_TIMEOUT=300 UV_LINK_MODE=copy uv sync --locked --no-dev --no-install-project && useradd --create-home utsav
ENV PATH="/srv/.venv/bin:$PATH" PYTHONPATH=/srv/apps/api PYTHONDONTWRITEBYTECODE=1
COPY alembic.ini ./
COPY apps/api/app ./apps/api/app
COPY apps/api/migrations ./apps/api/migrations
RUN mkdir -p /srv/.cache && chown utsav:utsav /srv/.cache
USER utsav
