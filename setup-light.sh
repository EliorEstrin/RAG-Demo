#!/bin/bash

# 🚀 RAG Demo - Light Setup Script
# Sets up the project with minimal dependencies for quick testing

set -e

# Colors for pretty output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}🚀 RAG Demo - Light Setup${NC}"
echo "Setting up development environment with minimal dependencies..."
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

# Setup backend with light dependencies
echo -e "${BLUE}Setting up backend (light version)...${NC}"
cd backend

if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

echo "Activating virtual environment and installing light dependencies..."
source venv/bin/activate
pip install -q -r requirements-light.txt
echo -e "${GREEN}✓${NC} Light backend dependencies installed"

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
echo -e "${GREEN}🎉 Light setup complete!${NC}"
echo
echo -e "${CYAN}What's available:${NC}"
echo "✓ Basic API server with demo endpoints"
echo "✓ Full React frontend"
echo "✓ File upload UI (demo mode)"
echo
echo -e "${CYAN}To run:${NC}"
echo "   ${YELLOW}./quick-start.sh${NC}  - Start demo version"
echo "   ${YELLOW}./setup.sh${NC}       - Upgrade to full RAG (installs ML dependencies)"
echo "   ${YELLOW}./run.sh${NC}         - Start full version (after ./setup.sh)"
echo
echo -e "${BLUE}Happy coding! 🚀${NC}"