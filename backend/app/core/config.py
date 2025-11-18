"""Application configuration."""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "HireWise"
    api_v1_prefix: str = "/api"
    secret_key: str = "super-secret-hirewise-key-change-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24  # 24 hours
    sentence_transformer_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    
    # Database
    database_url: str = "sqlite:///./hirewise.db"
    
    # File upload
    max_upload_size: int = 10 * 1024 * 1024  # 10MB
    upload_directory: str = "./uploads"
    
    # ML Settings
    faiss_index_path: str = "./app/ml/data/job_index.faiss"
    jobs_data_path: str = "./app/ml/data/jobs.json"
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()

