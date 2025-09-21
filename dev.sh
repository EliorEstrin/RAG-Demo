#!/bin/bash

# 🚀 RAG Demo - Quick Development Starter
# Automatically sets up and starts both backend and frontend

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}🚀 RAG Demo - Development Mode${NC}"

# Function to kill background processes on exit
cleanup() {
    echo -e "\n${YELLOW}Shutting down services...${NC}"
    kill $(jobs -p) 2>/dev/null || true
    exit
}

trap cleanup SIGINT SIGTERM

# Check if setup is needed
SETUP_NEEDED=false

if [ ! -d "backend/venv" ]; then
    echo -e "${YELLOW}⚠️  Backend virtual environment not found${NC}"
    SETUP_NEEDED=true
fi

if [ ! -d "frontend/node_modules" ]; then
    echo -e "${YELLOW}⚠️  Frontend dependencies not found${NC}"
    SETUP_NEEDED=true
fi

# Run setup if needed
if [ "$SETUP_NEEDED" = true ]; then
    echo -e "${BLUE}Running setup first...${NC}"
    ./setup.sh
    echo
fi

# Start backend
echo -e "${BLUE}Starting backend...${NC}"
cd backend
source venv/bin/activate

# Check if FastAPI is installed
if ! python -c "import fastapi" 2>/dev/null; then
    echo -e "${YELLOW}Installing backend dependencies...${NC}"
    pip install -q -r requirements.txt
fi

python main.py &
BACKEND_PID=$!
cd ..

# Wait for backend to start
sleep 3

# Start frontend
echo -e "${BLUE}Starting frontend...${NC}"
cd frontend

# Check if React is available
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    npm install --silent
fi

npm run dev &
FRONTEND_PID=$!
cd ..

echo
echo -e "${GREEN}🎉 Development environment is running!${NC}"
echo -e "   Frontend: ${CYAN}http://localhost:3000${NC}"
echo -e "   Backend:  ${CYAN}http://localhost:8000${NC}"
echo -e "   API Docs: ${CYAN}http://localhost:8000/docs${NC}"
echo
echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}"

# Wait for processes
wait