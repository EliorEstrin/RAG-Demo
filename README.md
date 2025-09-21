# 🤖 RAG Demo - Chat with Your Documents

A full-stack RAG (Retrieval-Augmented Generation) application that lets you upload documents, create vector embeddings, and chat with your data using various AI models.

## ⚡ Quick Start

```bash
git clone https://github.com/EliorEstrin/RAG-Demo.git
cd RAG-Demo
./quick-start.sh  # Instant demo (30 seconds)
```

That's it! Your app will be running at [http://localhost:3000](http://localhost:3000)

### 🚀 Quick vs Full Setup

- **Quick Demo**: `./quick-start.sh` - Light version, runs immediately
- **Full RAG**: `./setup.sh && ./run.sh` - Complete features with all AI models

## 🚀 Features

- **📁 Drag & Drop Upload** - Support for PDF, TXT, MD, DOCX files
- **🧠 Multiple Embedding Models** - OpenAI, Sentence Transformers, HuggingFace
- **🤖 Multiple LLM Providers** - OpenAI GPT, Google Gemini, Anthropic Claude
- **💾 Vector Database** - ChromaDB for efficient document storage and search
- **💬 Smart Chat Interface** - AI-powered chat with source attribution
- **🔄 Complete RAG Workflow** - From upload to chat in minutes

## 📋 Prerequisites

- Python 3.8+
- Node.js 16+
- Git

## 🛠️ Development

### Option 1: Quick Demo (Recommended for first try)
```bash
./quick-start.sh    # Instant demo with light dependencies
```

### Option 2: Full Setup (Complete RAG features)
```bash
./setup.sh    # One-time setup with all dependencies
./run.sh      # Start the full application
```

### Option 3: Manual Setup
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

### Option 4: Docker
```bash
docker-compose up --build
```

## ⚙️ Configuration

1. Copy environment files:
   ```bash
   cp .env.example .env
   cp frontend/.env.example frontend/.env
   ```

2. Add your API keys to `.env`:
   ```bash
   OPENAI_API_KEY=your_key_here
   GEMINI_API_KEY=your_key_here
   # ... other keys
   ```

3. Restart the application

## 🎯 How to Use

1. **Upload Documents** - Drag and drop your files (PDF, TXT, MD, DOCX)
2. **Choose Models** - Select your preferred embedding and LLM models
3. **Generate Vector DB** - Click "Generate & Chat" to process documents
4. **Start Chatting** - Ask questions about your documents!

## 📊 Architecture

- **Backend**: FastAPI + ChromaDB + LangChain
- **Frontend**: React + TypeScript + Tailwind CSS
- **Vector Database**: ChromaDB for embeddings and similarity search
- **Document Processing**: LangChain for parsing multiple file formats

## 🔗 API Endpoints

- `GET /` - Health check
- `POST /api/documents/upload` - Upload documents
- `POST /api/documents/process` - Create vector embeddings
- `POST /api/chat/` - Chat with documents
- `GET /api/embeddings/models` - Available models

## 📚 Project Structure

```
RAG-Demo/
├── backend/           # FastAPI backend
│   ├── app/
│   │   ├── api/      # API routes
│   │   ├── services/ # Business logic
│   │   └── models/   # Data models
│   └── main.py       # App entry point
├── frontend/          # React frontend
│   ├── src/
│   │   ├── components/ # UI components
│   │   ├── pages/     # Page components
│   │   └── services/  # API services
│   └── package.json
├── setup.sh          # Full setup script
├── run.sh            # Run full application
├── quick-start.sh    # Instant demo script
└── docker-compose.yml # Docker setup
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests (if any)
5. Submit a pull request

## 📝 License

MIT License - see LICENSE file for details

---

**Happy coding! 🚀**
