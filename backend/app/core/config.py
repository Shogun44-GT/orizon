from pydantic_settings import BaseSettings
from typing import List
import json

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://orizon_user:orizon_pass@localhost:5432/orizon"
    SECRET_KEY: str = "orizon_dev_secret_change_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    MISTRAL_API_KEY: str = "mock"
    CORS_ORIGINS: str = '["http://localhost:3000","http://localhost:5173","http://localhost:80"]'

    @property
    def cors_origins_list(self) -> List[str]:
        return json.loads(self.CORS_ORIGINS)

    class Config:
        env_file = ".env"

settings = Settings()
