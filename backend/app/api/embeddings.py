from fastapi import APIRouter, HTTPException
from app.models.schemas import AvailableModelsResponse
from app.services.embedding_service import embedding_service
from app.services.llm_service import llm_service

router = APIRouter()

@router.get("/models", response_model=AvailableModelsResponse)
async def get_available_models():
    """Get all available embedding and LLM models"""
    try:
        embedding_models = embedding_service.get_available_models()
        llm_models = llm_service.get_available_models()

        return AvailableModelsResponse(
            embedding_models=embedding_models,
            llm_models=llm_models
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get models: {str(e)}")

@router.get("/providers/test")
async def test_providers():
    """Test which providers are properly configured"""
    results = {}

    # Test embedding providers
    embedding_providers = ["sentence-transformers"]
    if embedding_service.get_available_models():
        for model in embedding_service.get_available_models():
            provider = model.provider
            if provider not in results:
                results[provider] = {"type": "embedding", "status": "available"}

    # Test LLM providers
    llm_models = llm_service.get_available_models()
    for model in llm_models:
        provider = model.provider
        results[provider] = {"type": "llm", "status": "available"}

    return {"providers": results}