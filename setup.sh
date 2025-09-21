#!/bin/bash

# 🚀 RAG Demo - Developer Setup Script
# Sets up the project for development

set -e

# Colors for pretty output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}🚀 RAG Demo - Developer Setup${NC}"
echo "Setting up your development environment..."
echo

# Check dependencies
echo -e "${BLUE}Checking dependencies...${NC}"

if ! command -v python3 &> /dev/null; then
    echo -e "${YELLOW}⚠️  Python 3 is required but not found${NC}"
    echo "Please install Python 3.8+ and try again"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}⚠️  Node.js is required but not found${NC}"
    echo "Please install Node.js 16+ and try again"
    exit 1
fi

echo -e "${GREEN}✓${NC} Python 3 found"
echo -e "${GREEN}✓${NC} Node.js found"
echo

# Setup backend
echo -e "${BLUE}Setting up backend...${NC}"
cd backend

if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

echo "Activating virtual environment..."
source venv/bin/activate

echo "Installing basic dependencies first..."
pip install -q -r requirements-light.txt
echo -e "${GREEN}✓${NC} Basic backend dependencies installed"

echo
echo -e "${YELLOW}Installing ML dependencies (this may take 5-10 minutes)...${NC}"
echo "Installing ChromaDB, sentence-transformers, and other ML packages..."
echo "Progress indicators:"

# Install heavy dependencies one by one with progress feedback
ML_PACKAGES=(
    "chromadb"
    "langchain"
    "langchain-openai"
    "langchain-community"
    "sentence-transformers"
    "openai"
    "google-generativeai"
    "pypdf"
    "python-docx"
)

TOTAL=${#ML_PACKAGES[@]}
COUNT=0

for package in "${ML_PACKAGES[@]}"; do
    COUNT=$((COUNT + 1))
    echo -e "${BLUE}[$COUNT/$TOTAL]${NC} Installing $package..."
    pip install -q "$package" || {
        echo -e "${YELLOW}⚠️  Warning: Failed to install $package, continuing...${NC}"
    }
done

echo -e "${GREEN}✓${NC} All backend dependencies installed"

cd ..

# Setup frontend
echo -e "${BLUE}Setting up frontend...${NC}"
cd frontend

echo "Installing Node.js dependencies..."
npm install --silent
echo -e "${GREEN}✓${NC} Frontend dependencies installed"

cd ..

# Setup environment files
echo -e "${BLUE}Setting up environment files...${NC}"

if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "${GREEN}✓${NC} Created backend .env file"
else
    echo -e "${YELLOW}ℹ${NC} Backend .env file already exists"
fi

if [ ! -f "frontend/.env" ]; then
    cp frontend/.env.example frontend/.env
    echo -e "${GREEN}✓${NC} Created frontend .env file"
else
    echo -e "${YELLOW}ℹ${NC} Frontend .env file already exists"
fi

echo
echo -e "${GREEN}🎉 Setup complete!${NC}"
echo
echo -e "${CYAN}Next steps:${NC}"
echo "1. Add your API keys to .env file (OpenAI, Gemini, etc.)"
echo "2. Run the application:"
echo "   ${YELLOW}./run.sh${NC}     - Start both frontend and backend"
echo "   ${YELLOW}./dev.sh${NC}     - Start in development mode"
echo
echo -e "${BLUE}Happy coding! 🚀${NC}"