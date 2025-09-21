from pydantic import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # API Configuration
    app_name: str = "RAG Demo API"
    debug: bool = True

    # Vector Database
    chroma_persist_directory: str = "./data/chroma_db"

    # Embedding Providers
    openai_api_key: Optional[str] = None
    huggingface_api_key: Optional[str] = None

    # LLM Providers
    gemini_api_key: Optional[str] = None
    anthropic_api_key: Optional[str] = None

    # Default Models
    default_embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    default_llm_provider: str = "openai"
    default_llm_model: str = "gpt-3.5-turbo"

    # File Upload
    max_file_size: int = 10 * 1024 * 1024  # 10MB
    allowed_file_types: list = [".pdf", ".txt", ".md", ".docx"]
    upload_directory: str = "./data/uploads"

    class Config:
        env_file = ".env"

settings = Settings()