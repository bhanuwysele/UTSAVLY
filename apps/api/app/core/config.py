from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    app_name: str = "UTSAVLY API"
    app_env: str = "development"
    account_postgres: bool = False
    test_mail_host: str = "127.0.0.1"
    debug: bool = False
    api_v1_prefix: str = "/api/v1"
    cors_origins: str = "http://localhost:5173,http://localhost:8081,http://127.0.0.1:4177,http://127.0.0.1:5173"
    database_url: str = ""
    redis_url: str = "redis://127.0.0.1:56379/0"
    s3_endpoint: str = ""
    s3_access_key: str = ""
    s3_secret_key: str = ""
    razorpay_key_id: str = ""
    razorpay_key_secret: str = ""
    sentry_dsn: str = ""
    trace_endpoint: str = ""
    posthog_key: str = ""
    posthog_host: str = "https://us.i.posthog.com"

    model_config = SettingsConfigDict(
        env_file=(".env.stack", ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [
            origin.strip() for origin in self.cors_origins.split(",") if origin.strip()
        ]


settings = Settings()
