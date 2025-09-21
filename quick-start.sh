#!/bin/bash

# 🚀 RAG Demo - Quick Start (Light Version)
# Starts with minimal dependencies for immediate demo

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}🚀 RAG Demo - Quick Start (Light Version)${NC}"
echo "Starting with minimal dependencies for immediate demo..."

# Function to kill background processes on exit
cleanup() {
    echo -e "\n${YELLOW}Shutting down services...${NC}"
    kill $(jobs -p) 2>/dev/null || true
    exit
}

trap cleanup SIGINT SIGTERM

# Setup backend with light dependencies
echo -e "${BLUE}Setting up backend (light version)...${NC}"
cd backend

if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate

echo "Installing minimal dependencies..."
pip install -q fastapi uvicorn python-multipart python-dotenv pydantic aiofiles

echo -e "${GREEN}✓${NC} Backend ready with basic API"
cd ..

# Setup frontend
echo -e "${BLUE}Setting up frontend...${NC}"
cd frontend

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install --silent
fi

echo -e "${GREEN}✓${NC} Frontend ready"
cd ..

# Create simple demo backend
echo -e "${BLUE}Creating demo backend...${NC}"
cat > backend/demo.py << 'EOF'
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
EOF

# Start demo backend
echo -e "${BLUE}Starting demo backend...${NC}"
cd backend
source venv/bin/activate
python demo.py &
BACKEND_PID=$!
cd ..

sleep 2

# Start frontend
echo -e "${BLUE}Starting frontend...${NC}"
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo
echo -e "${GREEN}🎉 RAG Demo is running in DEMO MODE!${NC}"
echo -e "   Frontend: ${CYAN}http://localhost:3000${NC}"
echo -e "   Backend:  ${CYAN}http://localhost:8000${NC}"
echo -e "   API Test: ${CYAN}http://localhost:8000/health${NC}"
echo
echo -e "${YELLOW}This is a light demo version. For full RAG functionality:${NC}"
echo -e "   1. Stop this demo (Ctrl+C)"
echo -e "   2. Run: ${CYAN}./setup.sh${NC} (installs full dependencies)"
echo -e "   3. Run: ${CYAN}./run.sh${NC} (full RAG application)"
echo
echo -e "${YELLOW}Press Ctrl+C to stop${NC}"

# Wait for processes
wait