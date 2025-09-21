from typing import List, Optional
from langchain.embeddings import OpenAIEmbeddings, HuggingFaceEmbeddings
from sentence_transformers import SentenceTransformer
import openai
from app.core.config import settings
from app.models.schemas import EmbeddingProvider, EmbeddingModelInfo

class EmbeddingService:
    def __init__(self):
        self.embedding_models = {}

    def get_embedding_function(self, provider: EmbeddingProvider, model_name: Optional[str] = None):
        """Get embedding function based on provider and model"""

        if provider == EmbeddingProvider.OPENAI:
            if not settings.openai_api_key:
                raise ValueError("OpenAI API key not configured")

            model_name = model_name or "text-embedding-ada-002"
            return OpenAIEmbeddings(
                openai_api_key=settings.openai_api_key,
                model=model_name
            )

        elif provider == EmbeddingProvider.SENTENCE_TRANSFORMERS:
            model_name = model_name or settings.default_embedding_model
            return HuggingFaceEmbeddings(
                model_name=model_name,
                model_kwargs={'device': 'cpu'}
            )

        elif provider == EmbeddingProvider.HUGGINGFACE:
            if not settings.huggingface_api_key:
                raise ValueError("HuggingFace API key not configured")

            model_name = model_name or "sentence-transformers/all-MiniLM-L6-v2"
            return HuggingFaceEmbeddings(
                model_name=model_name,
                model_kwargs={'device': 'cpu'}
            )

        else:
            raise ValueError(f"Unsupported embedding provider: {provider}")

    def embed_documents(
        self,
        texts: List[str],
        provider: EmbeddingProvider,
        model_name: Optional[str] = None
    ) -> List[List[float]]:
        """Embed a list of documents"""
        embedding_function = self.get_embedding_function(provider, model_name)
        return embedding_function.embed_documents(texts)

    def embed_query(
        self,
        text: str,
        provider: EmbeddingProvider,
        model_name: Optional[str] = None
    ) -> List[float]:
        """Embed a single query"""
        embedding_function = self.get_embedding_function(provider, model_name)
        return embedding_function.embed_query(text)

    def get_available_models(self) -> List[EmbeddingModelInfo]:
        """Get list of available embedding models"""
        models = [
            EmbeddingModelInfo(
                provider="sentence-transformers",
                model_name="all-MiniLM-L6-v2",
                description="Lightweight, fast, and good performance",
                dimensions=384
            ),
            EmbeddingModelInfo(
                provider="sentence-transformers",
                model_name="all-mpnet-base-v2",
                description="High quality embeddings, slower than MiniLM",
                dimensions=768
            ),
            EmbeddingModelInfo(
                provider="sentence-transformers",
                model_name="multi-qa-MiniLM-L6-cos-v1",
                description="Optimized for semantic search and Q&A",
                dimensions=384
            )
        ]

        if settings.openai_api_key:
            models.extend([
                EmbeddingModelInfo(
                    provider="openai",
                    model_name="text-embedding-ada-002",
                    description="OpenAI's most capable embedding model",
                    dimensions=1536
                ),
                EmbeddingModelInfo(
                    provider="openai",
                    model_name="text-embedding-3-small",
                    description="OpenAI's newer, smaller embedding model",
                    dimensions=1536
                ),
                EmbeddingModelInfo(
                    provider="openai",
                    model_name="text-embedding-3-large",
                    description="OpenAI's largest embedding model",
                    dimensions=3072
                )
            ])

        return models

# Global instance
embedding_service = EmbeddingService()