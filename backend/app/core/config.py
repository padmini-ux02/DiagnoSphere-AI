import os
from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str = "DiagnoSphere AI"
    API_V1_STR: str = "/api/v1"
    
    # JWT & Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super_secret_healthcare_jwt_key_991828182711")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Database
    # Use environment DATABASE_URL or fallback to local SQLite for instant demo
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./diagnosphere.db").replace(
        "postgres://", "postgresql://", 1
    )
    
    # CORS Origins
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:8000",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:3002",
        "http://127.0.0.1:8000",
    ]
    
    class Config:
        case_sensitive = True

settings = Settings()
