
from pathlib import Path
from typing import Literal

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Roomera API"
    environment: str = "development"
    database_url: str
    frontend_origins: str = "http://localhost:5173"

    # Development-only OTP fallback.
    otp_dev_mode: bool = False

    # JWT signing secret. Must remain backend-only.
    secret_key: str

    # Token/session settings.
    access_token_minutes: int = 10
    refresh_idle_days: int = 7
    refresh_absolute_days: int = 30
    jwt_issuer: str = "roomera-api"
    jwt_audience: str = "roomera-client"

    # Cookie settings.
    cookie_secure: bool = False
    cookie_samesite: Literal["lax", "strict", "none"] = "lax"

    # SMTP settings. Keep credentials in backend/.env.
    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_username: str | None = None
    smtp_password: str | None = None
    smtp_from_email: str | None = None
    smtp_from_name: str = "Roomera"

    model_config = SettingsConfigDict(
        env_file=str(Path(__file__).resolve().parents[2] / ".env"),
        extra="ignore",
    )

    @field_validator("secret_key")
    @classmethod
    def validate_secret_key(cls, value: str) -> str:
        if len(value) < 32:
            raise ValueError(
                "SECRET_KEY must contain at least 32 characters."
            )
        return value

    @model_validator(mode="after")
    def validate_cookie_security(self):
        if self.environment.lower() != "development":
            if not self.cookie_secure:
                raise ValueError(
                    "COOKIE_SECURE must be true outside development."
                )

        if self.cookie_samesite == "none" and not self.cookie_secure:
            raise ValueError(
                "SameSite=None requires COOKIE_SECURE=true."
            )

        return self

    @property
    def cors_origins(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.frontend_origins.split(",")
            if origin.strip()
        ]


settings = Settings()
