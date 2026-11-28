from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Application configuration loaded from environment or .env file."""

    app_name: str = "Asahimas Maintenance Data Bank"
    database_url: str = f"sqlite:///{(BASE_DIR / 'asahi_databank.db').as_posix()}"
    upload_dir: str = str(BASE_DIR / "storage" / "documents")
    cors_origins: list[str] = ["http://localhost:5180", "http://localhost:3000", "http://127.0.0.1:5180"]

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()
