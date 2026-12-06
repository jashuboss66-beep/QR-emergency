from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Application configuration loaded from environment variables or .env file."""

    APP_NAME: str = "QR Emergency Personal Information & Safety System"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # Database (SQLite default; PostgreSQL migration-ready via DATABASE_URL)
    DATABASE_URL: str = f"sqlite:///{(BASE_DIR / 'qr_emergency.db').as_posix()}"

    # Security & JWT
    SECRET_KEY: str = "dev-only-change-in-production-use-long-random-secret"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # Public Frontend Base URL embedded in generated QR codes
    PUBLIC_BASE_URL: str = "http://localhost:3000"

    # CORS
    CORS_ORIGINS: str = (
        "http://localhost:3000,http://127.0.0.1:3000,http://localhost:8081,"
        "https://qr-emergency.vercel.app"
    )
    CORS_ORIGIN_REGEX: str = r"^https://qr-emergency(-[a-z0-9-]+)?\.vercel\.app$"

    # File Storage
    UPLOAD_DIR: Path = BASE_DIR / "uploads"
    GENERATED_QR_DIR: Path = BASE_DIR / "generated_qr"
    MAX_UPLOAD_SIZE_MB: int = 2

    # External Maps API (optional; falls back to OpenStreetMap Overpass API)
    GOOGLE_MAPS_API_KEY: str = ""

    # Rate Limiting
    RATE_LIMIT_ENABLED: bool = True
    RATE_LIMIT_PUBLIC_PER_MINUTE: int = 30
    RATE_LIMIT_AUTH_PER_MINUTE: int = 15

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    @property
    def cors_origins_list(self) -> List[str]:
        return [
            origin.strip().rstrip("/")
            for origin in self.CORS_ORIGINS.split(",")
            if origin.strip()
        ]

    @property
    def max_upload_bytes(self) -> int:
        return self.MAX_UPLOAD_SIZE_MB * 1024 * 1024


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    settings.GENERATED_QR_DIR.mkdir(parents=True, exist_ok=True)
    return settings
