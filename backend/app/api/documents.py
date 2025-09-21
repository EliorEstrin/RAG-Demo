from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from typing import List
import os
from pathlib import Path

from app.models.schemas import (
    DocumentUploadResponse,
    ProcessDocumentsRequest,
    ProcessDocumentsResponse,
    CollectionsResponse
)
from app.services.document_processor import document_processor
from app.services.vector_db import vector_db
from app.services.embedding_service import embedding_service

router = APIRouter()

# In-memory store for uploaded documents (in production, use a database)
uploaded_documents = {}

@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(file: UploadFile = File(...)):
    """Upload a document"""
    try:
        # Save the uploaded file
        file_id, file_path = await document_processor.save_uploaded_file(file)

        # Store document info
        uploaded_documents[file_id] = {
            "id": file_id,
            "filename": file.filename,
            "file_type": Path(file.filename).suffix.lower(),
            "file_path": file_path,
            "size": os.path.getsize(file_path),
            "status": "uploaded"
        }

        return DocumentUploadResponse(
            id=file_id,
            filename=file.filename,
            file_type=Path(file.filename).suffix.lower(),
            size=os.path.getsize(file_path),
            status="uploaded",
            message="File uploaded successfully"
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@router.post("/process", response_model=ProcessDocumentsResponse)
async def process_documents(request: ProcessDocumentsRequest):
    """Process uploaded documents and add to vector database"""
    try:
        processed_count = 0
        failed_count = 0
        all_texts = []
        all_metadatas = []

        # Create a new collection
        collection_id = vector_db.create_collection(
            name="documents",
            embedding_function=embedding_service.get_embedding_function(
                request.embedding_provider,
                request.embedding_model
            )
        )

        for doc_id in request.document_ids:
            if doc_id not in uploaded_documents:
                failed_count += 1
                continue

            doc_info = uploaded_documents[doc_id]

            try:
                # Process the document
                documents = document_processor.process_document(
                    doc_info["file_path"],
                    doc_info["file_type"]
                )

                # Prepare for vectorization
                texts, metadatas = document_processor.prepare_for_vectorization(documents)

                # Add document info to metadata
                for metadata in metadatas:
                    metadata.update({
                        "document_id": doc_id,
                        "filename": doc_info["filename"],
                        "file_type": doc_info["file_type"]
                    })

                all_texts.extend(texts)
                all_metadatas.extend(metadatas)

                # Update document status
                uploaded_documents[doc_id]["status"] = "processed"
                processed_count += 1

                # Clean up the uploaded file
                await document_processor.cleanup_file(doc_info["file_path"])

            except Exception as e:
                print(f"Failed to process document {doc_id}: {e}")
                uploaded_documents[doc_id]["status"] = "failed"
                failed_count += 1

        # Add all documents to the vector database
        if all_texts:
            vector_db.add_documents(
                collection_id=collection_id,
                documents=all_texts,
                metadatas=all_metadatas
            )

        return ProcessDocumentsResponse(
            status="completed",
            processed_count=processed_count,
            failed_count=failed_count,
            collection_id=collection_id,
            message=f"Processed {processed_count} documents successfully"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

@router.get("/collections", response_model=CollectionsResponse)
async def get_collections():
    """Get all document collections"""
    try:
        collections = vector_db.list_collections()
        return CollectionsResponse(collections=collections)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get collections: {str(e)}")

@router.delete("/collections/{collection_id}")
async def delete_collection(collection_id: str):
    """Delete a document collection"""
    try:
        vector_db.delete_collection(collection_id)
        return {"message": f"Collection {collection_id} deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete collection: {str(e)}")

@router.get("/")
async def list_uploaded_documents():
    """List all uploaded documents"""
    return {"documents": list(uploaded_documents.values())}