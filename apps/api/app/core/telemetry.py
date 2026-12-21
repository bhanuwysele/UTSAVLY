from fastapi import FastAPI
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider


def instrument(application: FastAPI) -> None:
    from app.core.config import settings

    if settings.sentry_dsn:
        import sentry_sdk

        sentry_sdk.init(
            dsn=settings.sentry_dsn,
            environment=settings.app_env,
            max_request_body_size="never",
        )
    provider = TracerProvider(resource=Resource.create({"service.name": "utsav-api"}))
    if settings.trace_endpoint:
        from opentelemetry.exporter.otlp.proto.http.trace_exporter import (
            OTLPSpanExporter,
        )
        from opentelemetry.sdk.trace.export import BatchSpanProcessor

        provider.add_span_processor(
            BatchSpanProcessor(OTLPSpanExporter(endpoint=settings.trace_endpoint))
        )
    FastAPIInstrumentor.instrument_app(
        application, tracer_provider=provider, excluded_urls="health,ready"
    )
