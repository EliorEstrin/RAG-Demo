# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a full-stack RAG (Retrieval-Augmented Generation) application that allows users to upload documents, create vector embeddings, and chat with their data using various AI models. The application features a modern React frontend and a FastAPI backend with ChromaDB for vector storage.

## Architecture

### Backend (Python + FastAPI)
- **API Framework**: FastAPI with automatic OpenAPI documentation
- **Vector Database**: ChromaDB for document embeddings and similarity search
- **Document Processing**: LangChain for parsing PDFs, DOCX, TXT, and Markdown files
- **Multiple Embedding Providers**: OpenAI, Sentence Transformers, HuggingFace
- **Multiple LLM Providers**: OpenAI GPT, Google Gemini, Anthropic Claude
- **File Upload**: Support for drag-and-drop file uploads up to 10MB

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript and Vite
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Custom components for file upload, model selection, and chat
- **State Management**: React hooks for local state management
- **API Communication**: Axios for HTTP requests to backend

## Development Commands

### Quick Start (Recommended)
```bash
./quick-start.sh  # Instant demo with light dependencies (30 seconds)
# OR for full features:
./setup.sh        # One-time setup of all dependencies and environment files
./run.sh          # Start both backend and frontend in production mode
./dev.sh          # Start both backend and frontend in development mode
```

### Linting and Type Checking
```bash
# Frontend linting and type checking
cd frontend
npm run lint      # ESLint with TypeScript support
npm run build     # TypeScript compilation + Vite build

# Backend (no specific linting configured, uses standard Python)
cd backend
python -m py_compile app/  # Basic Python syntax checking
```

### Manual Setup (Alternative)
```bash
# Backend
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

### Docker Setup (Alternative)
```bash
docker-compose up --build
```

### Running the Application
- **Development**: `./dev.sh` (runs on http://localhost:3000 with hot reload)
- **Production**: `./run.sh` (optimized for production)
- **Docker**: `docker-compose up` (containerized environment)

## Environment Configuration

### Backend Environment Variables (.env)
- `OPENAI_API_KEY`: For OpenAI embeddings and LLM
- `GEMINI_API_KEY`: For Google Gemini LLM
- `ANTHROPIC_API_KEY`: For Anthropic Claude LLM
- `HUGGINGFACE_API_KEY`: For HuggingFace embeddings
- `CHROMA_PERSIST_DIRECTORY`: ChromaDB storage location
- `UPLOAD_DIRECTORY`: File upload storage location
- `MAX_FILE_SIZE`: Maximum file size for uploads (default: 10MB)

### Frontend Environment Variables (.env)
- `VITE_API_URL`: Backend API URL (default: http://localhost:8000)

## Key Features

1. **Document Upload**: Drag-and-drop interface supporting PDF, TXT, MD, DOCX files
2. **Multiple Embedding Models**: Choose from OpenAI, Sentence Transformers, or HuggingFace
3. **Multiple LLM Providers**: Support for OpenAI, Gemini, and Anthropic models
4. **Vector Database**: ChromaDB for efficient similarity search
5. **RAG Chat Interface**: Chat with documents using retrieved context
6. **Source Attribution**: Show which documents were used to generate responses
7. **Collection Management**: Create, view, and delete document collections

## API Endpoints

### Documents API (`/api/documents/`)
- `POST /upload`: Upload a document
- `POST /process`: Process documents and create embeddings
- `GET /collections`: List all document collections
- `DELETE /collections/{id}`: Delete a collection

### Chat API (`/api/chat/`)
- `POST /`: Send a chat message and get RAG response
- `GET /collections/{id}/test`: Test collection status

### Embeddings API (`/api/embeddings/`)
- `GET /models`: Get available embedding and LLM models
- `GET /providers/test`: Test provider configurations

## File Structure

```
RAG-Demo/
├── backend/
│   ├── app/
│   │   ├── api/          # API route handlers
│   │   ├── core/         # Configuration and settings
│   │   ├── models/       # Pydantic schemas
│   │   └── services/     # Business logic services
│   ├── requirements.txt
│   └── main.py
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   └── types/        # TypeScript types
│   ├── package.json
│   └── vite.config.ts
├── .env.example
└── CLAUDE.md
```

## Common Development Tasks

### Adding New Document Types
1. Update `allowed_file_types` in `backend/app/core/config.py`
2. Add processing logic in `backend/app/services/document_processor.py`
3. Update file validation in `frontend/src/components/FileUpload.tsx`

### Adding New Embedding Providers
1. Implement provider in `backend/app/services/embedding_service.py`
2. Add provider to `EmbeddingProvider` enum in schemas
3. Update model selection UI in frontend

### Adding New LLM Providers
1. Implement provider in `backend/app/services/llm_service.py`
2. Add provider to `LLMProvider` enum in schemas
3. Update model selection UI in frontend

## Data Storage

- **Vector Database**: ChromaDB stores embeddings in `./data/chroma_db/`
- **Uploaded Files**: Temporarily stored in `./data/uploads/` during processing
- **Collections**: Each processed document set becomes a ChromaDB collection

## Developer Onboarding

### Super Quick Start for New Developers
```bash
git clone https://github.com/EliorEstrin/RAG-Demo.git
cd RAG-Demo
./quick-start.sh    # Instant demo (30 seconds) - light dependencies
# OR
./dev.sh           # Full setup and start (5-10 minutes) - all features
```

The scripts are intelligent and will:
- ✅ Check for required dependencies (Python 3.8+, Node.js 16+)
- 🔧 Create Python virtual environment if missing
- 📦 Install all backend and frontend dependencies automatically
- ⚙️ Set up environment files from examples
- 🚀 Start both services with proper error handling
- 🔄 Handle graceful shutdown with Ctrl+C

### Available Scripts
- `./quick-start.sh` - Instant demo with light dependencies (30 seconds)
- `./setup.sh` - One-time project setup with full dependencies (5-10 minutes)
- `./dev.sh` - Development mode with auto-setup and hot reload
- `./run.sh` - Production mode with auto-setup
- `docker-compose up --build` - Containerized option

## Development Tips

- Backend API documentation available at http://localhost:8000/docs when running
- Use the `/api/embeddings/providers/test` endpoint to verify API key configuration
- File uploads are processed asynchronously and cleaned up after vectorization
- Frontend includes error handling for failed uploads and API calls
- The chat interface shows source attribution with similarity scores
- Scripts automatically detect missing dependencies and install them
- Environment files (.env) are automatically created from examples during setup
- `quick-start.sh` provides instant demo with minimal dependencies for immediate testing
- Heavy ML dependencies (torch, transformers, chromadb) only installed when needed for full features