"""Configuration for the FastAPI application."""

import os
from typing import Optional
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings."""

    # Database
    database_url: str = os.getenv(
        "DATABASE_URL",
        "postgresql://user:password@localhost:5432/kiosk_db"
    )

    # Server
    debug: bool = os.getenv("DEBUG", "False").lower() == "true"
    environment: str = os.getenv("ENVIRONMENT", "development")

    # Frontend
    frontend_url: str = os.getenv("FRONTEND_URL", "http://localhost:5173")

    # Logging
    log_level: str = os.getenv("LOG_LEVEL", "INFO")

    class Config:
        case_sensitive = False
        env_file = ".env"


settings = Settings()
