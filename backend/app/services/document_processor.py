import os
import uuid
from typing import List, Dict, Any, Tuple
from pathlib import Path
import aiofiles
from fastapi import UploadFile
import asyncio

# Document processing imports
from langchain.document_loaders import PyPDFLoader, TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.schema import Document
import docx

from app.core.config import settings

class DocumentProcessor:
    def __init__(self):
        os.makedirs(settings.upload_directory, exist_ok=True)
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
            length_function=len,
        )

    async def save_uploaded_file(self, file: UploadFile) -> Tuple[str, str]:
        """Save uploaded file and return file_id and file_path"""
        file_id = str(uuid.uuid4())
        file_extension = Path(file.filename).suffix.lower()

        if file_extension not in settings.allowed_file_types:
            raise ValueError(f"File type {file_extension} not supported")

        file_path = os.path.join(settings.upload_directory, f"{file_id}{file_extension}")

        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            if len(content) > settings.max_file_size:
                raise ValueError(f"File size exceeds {settings.max_file_size} bytes")
            await f.write(content)

        return file_id, file_path

    def process_pdf(self, file_path: str) -> List[Document]:
        """Process PDF file"""
        loader = PyPDFLoader(file_path)
        documents = loader.load()
        return self.text_splitter.split_documents(documents)

    def process_text(self, file_path: str) -> List[Document]:
        """Process text file"""
        loader = TextLoader(file_path, encoding='utf-8')
        documents = loader.load()
        return self.text_splitter.split_documents(documents)

    def process_docx(self, file_path: str) -> List[Document]:
        """Process DOCX file"""
        doc = docx.Document(file_path)
        full_text = []
        for paragraph in doc.paragraphs:
            full_text.append(paragraph.text)

        content = '\n'.join(full_text)
        document = Document(
            page_content=content,
            metadata={"source": file_path, "type": "docx"}
        )
        return self.text_splitter.split_documents([document])

    def process_markdown(self, file_path: str) -> List[Document]:
        """Process Markdown file"""
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        document = Document(
            page_content=content,
            metadata={"source": file_path, "type": "markdown"}
        )
        return self.text_splitter.split_documents([document])

    def process_document(self, file_path: str, file_type: str) -> List[Document]:
        """Process document based on file type"""
        if file_type == '.pdf':
            return self.process_pdf(file_path)
        elif file_type == '.txt':
            return self.process_text(file_path)
        elif file_type == '.docx':
            return self.process_docx(file_path)
        elif file_type == '.md':
            return self.process_markdown(file_path)
        else:
            raise ValueError(f"Unsupported file type: {file_type}")

    def prepare_for_vectorization(self, documents: List[Document]) -> Tuple[List[str], List[Dict[str, Any]]]:
        """Prepare documents for vectorization"""
        texts = []
        metadatas = []

        for doc in documents:
            texts.append(doc.page_content)
            metadata = dict(doc.metadata)
            metadata['chunk_id'] = str(uuid.uuid4())
            metadatas.append(metadata)

        return texts, metadatas

    async def cleanup_file(self, file_path: str):
        """Clean up uploaded file"""
        try:
            if os.path.exists(file_path):
                os.remove(file_path)
        except Exception as e:
            print(f"Failed to cleanup file {file_path}: {e}")

# Global instance
document_processor = DocumentProcessor()