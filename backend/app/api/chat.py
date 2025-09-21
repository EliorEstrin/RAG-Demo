from fastapi import APIRouter, HTTPException
from app.models.schemas import ChatRequest, ChatResponse
from app.services.vector_db import vector_db
from app.services.llm_service import llm_service
from app.services.embedding_service import embedding_service

router = APIRouter()

@router.post("/", response_model=ChatResponse)
async def chat_with_documents(request: ChatRequest):
    """Chat with documents using RAG"""
    try:
        # Search for relevant documents
        search_results = vector_db.search_similar(
            collection_id=request.collection_id,
            query=request.message,
            n_results=request.max_results
        )

        if not search_results["documents"] or not search_results["documents"][0]:
            raise HTTPException(
                status_code=404,
                detail="No relevant documents found for the query"
            )

        # Extract documents and metadata
        documents = search_results["documents"][0]
        metadatas = search_results["metadatas"][0] if search_results["metadatas"] else []
        distances = search_results["distances"][0] if search_results["distances"] else []

        # Generate response using LLM
        response_text = llm_service.generate_response(
            prompt=request.message,
            context_documents=documents,
            provider=request.llm_provider,
            model_name=request.llm_model
        )

        # Prepare sources information
        sources = []
        for i, (doc, metadata, distance) in enumerate(zip(documents, metadatas, distances)):
            sources.append({
                "chunk_id": metadata.get("chunk_id", f"chunk_{i}"),
                "filename": metadata.get("filename", "unknown"),
                "file_type": metadata.get("file_type", "unknown"),
                "content_preview": doc[:200] + "..." if len(doc) > 200 else doc,
                "similarity_score": 1 - distance if distance else None  # Convert distance to similarity
            })

        return ChatResponse(
            response=response_text,
            sources=sources,
            metadata={
                "query": request.message,
                "collection_id": request.collection_id,
                "llm_provider": request.llm_provider,
                "llm_model": request.llm_model,
                "documents_found": len(documents)
            }
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")

@router.get("/collections/{collection_id}/test")
async def test_collection(collection_id: str):
    """Test if collection exists and has documents"""
    try:
        collection = vector_db.get_collection(collection_id)
        count = collection.count()

        return {
            "collection_id": collection_id,
            "document_count": count,
            "status": "ready" if count > 0 else "empty"
        }
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Collection not found: {str(e)}")