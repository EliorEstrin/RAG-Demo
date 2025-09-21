from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

app = FastAPI(title="RAG Demo API (Light)", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "🚀 RAG Demo API is running!", "status": "ready", "version": "light"}

@app.get("/health")
async def health():
    return {"status": "healthy", "message": "Quick start version running"}

@app.get("/api/embeddings/models")
async def get_models():
    return {
        "embedding_models": [
            {"provider": "demo", "model_name": "demo-embedding", "description": "Demo embedding model"}
        ],
        "llm_models": [
            {"provider": "demo", "model_name": "demo-llm", "description": "Demo language model"}
        ]
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
