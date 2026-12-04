from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )

    database_url: str
    redis_url: str
    secret_key: str
    access_token_expire_minutes: int = 60
    environment: str = "development"

    storage_root: str = "storage"
    max_upload_size_mb: int = 512

    @property
    def storage_originals(self) -> str:
        from pathlib import Path
        return str(Path(self.storage_root) / "originals")

    @property
    def storage_working(self) -> str:
        from pathlib import Path
        return str(Path(self.storage_root) / "working")

    @property
    def storage_derived(self) -> str:
        from pathlib import Path
        return str(Path(self.storage_root) / "derived")

    @property
    def storage_reports(self) -> str:
        from pathlib import Path
        return str(Path(self.storage_root) / "reports")


@lru_cache
def get_settings() -> Settings:
    return Settings()