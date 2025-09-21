import chromadb
from chromadb.config import Settings as ChromaSettings
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime
import os
from app.core.config import settings

class VectorDBService:
    def __init__(self):
        os.makedirs(settings.chroma_persist_directory, exist_ok=True)
        self.client = chromadb.PersistentClient(
            path=settings.chroma_persist_directory,
            settings=ChromaSettings(anonymized_telemetry=False)
        )

    def create_collection(self, name: str, embedding_function=None) -> str:
        """Create a new collection and return its ID"""
        collection_id = f"{name}_{uuid.uuid4().hex[:8]}"

        try:
            collection = self.client.create_collection(
                name=collection_id,
                embedding_function=embedding_function
            )
            return collection_id
        except Exception as e:
            raise Exception(f"Failed to create collection: {str(e)}")

    def get_collection(self, collection_id: str):
        """Get existing collection by ID"""
        try:
            return self.client.get_collection(name=collection_id)
        except Exception as e:
            raise Exception(f"Collection not found: {str(e)}")

    def add_documents(
        self,
        collection_id: str,
        documents: List[str],
        metadatas: List[Dict[str, Any]],
        ids: Optional[List[str]] = None
    ):
        """Add documents to a collection"""
        collection = self.get_collection(collection_id)

        if ids is None:
            ids = [str(uuid.uuid4()) for _ in documents]

        try:
            collection.add(
                documents=documents,
                metadatas=metadatas,
                ids=ids
            )
            return ids
        except Exception as e:
            raise Exception(f"Failed to add documents: {str(e)}")

    def search_similar(
        self,
        collection_id: str,
        query: str,
        n_results: int = 5
    ) -> Dict[str, Any]:
        """Search for similar documents"""
        collection = self.get_collection(collection_id)

        try:
            results = collection.query(
                query_texts=[query],
                n_results=n_results
            )
            return results
        except Exception as e:
            raise Exception(f"Search failed: {str(e)}")

    def list_collections(self) -> List[Dict[str, Any]]:
        """List all collections"""
        try:
            collections = self.client.list_collections()
            collection_info = []

            for collection in collections:
                count = collection.count()
                collection_info.append({
                    "id": collection.name,
                    "name": collection.name.split("_")[0],
                    "document_count": count,
                    "created_at": datetime.now().isoformat()  # Placeholder
                })

            return collection_info
        except Exception as e:
            raise Exception(f"Failed to list collections: {str(e)}")

    def delete_collection(self, collection_id: str):
        """Delete a collection"""
        try:
            self.client.delete_collection(name=collection_id)
        except Exception as e:
            raise Exception(f"Failed to delete collection: {str(e)}")

# Global instance
vector_db = VectorDBService()