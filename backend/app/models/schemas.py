from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from enum import Enum

class EmbeddingProvider(str, Enum):
    OPENAI = "openai"
    SENTENCE_TRANSFORMERS = "sentence-transformers"
    HUGGINGFACE = "huggingface"

class LLMProvider(str, Enum):
    OPENAI = "openai"
    GEMINI = "gemini"
    ANTHROPIC = "anthropic"

class DocumentUploadResponse(BaseModel):
    id: str
    filename: str
    file_type: str
    size: int
    status: str
    message: str

class ProcessDocumentsRequest(BaseModel):
    document_ids: List[str]
    embedding_provider: EmbeddingProvider
    embedding_model: Optional[str] = None

class ProcessDocumentsResponse(BaseModel):
    status: str
    processed_count: int
    failed_count: int
    collection_id: str
    message: str

class ChatRequest(BaseModel):
    message: str
    collection_id: str
    llm_provider: LLMProvider
    llm_model: Optional[str] = None
    max_results: Optional[int] = 5

class ChatResponse(BaseModel):
    response: str
    sources: List[Dict[str, Any]]
    metadata: Dict[str, Any]

class EmbeddingModelInfo(BaseModel):
    provider: str
    model_name: str
    description: str
    dimensions: Optional[int] = None

class LLMModelInfo(BaseModel):
    provider: str
    model_name: str
    description: str
    context_length: Optional[int] = None

class AvailableModelsResponse(BaseModel):
    embedding_models: List[EmbeddingModelInfo]
    llm_models: List[LLMModelInfo]

class CollectionInfo(BaseModel):
    id: str
    name: str
    document_count: int
    created_at: str
    embedding_model: str

class CollectionsResponse(BaseModel):
    collections: List[CollectionInfo]