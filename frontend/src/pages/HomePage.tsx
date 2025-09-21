import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Play, Settings, Database } from 'lucide-react'
import { FileUpload } from '../components/FileUpload'
import { ModelSelector } from '../components/ModelSelector'
import {
  Document,
  EmbeddingProvider,
  LLMProvider,
  CollectionInfo
} from '../types/api'
import { documentsApi } from '../services/api'

export const HomePage: React.FC = () => {
  const [uploadedDocuments, setUploadedDocuments] = useState<Document[]>([])
  const [selectedEmbeddingProvider, setSelectedEmbeddingProvider] = useState<EmbeddingProvider>('sentence-transformers')
  const [selectedEmbeddingModel, setSelectedEmbeddingModel] = useState<string>('all-MiniLM-L6-v2')
  const [selectedLLMProvider, setSelectedLLMProvider] = useState<LLMProvider>('openai')
  const [selectedLLMModel, setSelectedLLMModel] = useState<string>('gpt-3.5-turbo')
  const [isProcessing, setIsProcessing] = useState(false)
  const [collections, setCollections] = useState<CollectionInfo[]>([])

  const navigate = useNavigate()

  useEffect(() => {
    fetchCollections()
  }, [])

  const fetchCollections = async () => {
    try {
      const response = await documentsApi.getCollections()
      setCollections(response.collections)
    } catch (error) {
      console.error('Failed to fetch collections:', error)
    }
  }

  const handleFilesUploaded = (documents: Document[]) => {
    setUploadedDocuments(documents)
  }

  const handleEmbeddingChange = (provider: EmbeddingProvider, model: string) => {
    setSelectedEmbeddingProvider(provider)
    setSelectedEmbeddingModel(model)
  }

  const handleLLMChange = (provider: LLMProvider, model: string) => {
    setSelectedLLMProvider(provider)
    setSelectedLLMModel(model)
  }

  const processDocuments = async () => {
    if (uploadedDocuments.length === 0) {
      alert('Please upload some documents first')
      return
    }

    setIsProcessing(true)

    try {
      const response = await documentsApi.processDocuments({
        document_ids: uploadedDocuments.map(doc => doc.id),
        embedding_provider: selectedEmbeddingProvider,
        embedding_model: selectedEmbeddingModel
      })

      alert(`Successfully processed ${response.processed_count} documents!`)

      // Navigate to chat page
      navigate(`/chat/${response.collection_id}`)

      // Refresh collections
      await fetchCollections()

      // Clear uploaded documents
      setUploadedDocuments([])

    } catch (error) {
      console.error('Failed to process documents:', error)
      alert('Failed to process documents. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const openChat = (collectionId: string) => {
    navigate(`/chat/${collectionId}`)
  }

  const deleteCollection = async (collectionId: string) => {
    if (!confirm('Are you sure you want to delete this collection?')) {
      return
    }

    try {
      await documentsApi.deleteCollection(collectionId)
      await fetchCollections()
    } catch (error) {
      console.error('Failed to delete collection:', error)
      alert('Failed to delete collection')
    }
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">RAG Demo</h1>
        <p className="mt-2 text-gray-600">
          Upload documents, create vector embeddings, and chat with your data using AI
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Step 1: Upload Documents */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <div className="bg-blue-100 rounded-full p-2 mr-3">
                <span className="text-blue-600 font-semibold text-sm">1</span>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Upload Documents</h2>
            </div>
            <FileUpload onFilesUploaded={handleFilesUploaded} />
          </div>

          {/* Step 2: Configure Models */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <div className="bg-blue-100 rounded-full p-2 mr-3">
                <span className="text-blue-600 font-semibold text-sm">2</span>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Configure Models</h2>
            </div>
            <ModelSelector
              selectedEmbeddingProvider={selectedEmbeddingProvider}
              selectedEmbeddingModel={selectedEmbeddingModel}
              selectedLLMProvider={selectedLLMProvider}
              selectedLLMModel={selectedLLMModel}
              onEmbeddingChange={handleEmbeddingChange}
              onLLMChange={handleLLMChange}
            />
          </div>

          {/* Step 3: Process & Chat */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <div className="bg-blue-100 rounded-full p-2 mr-3">
                <span className="text-blue-600 font-semibold text-sm">3</span>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Generate Vector Database</h2>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-gray-600">
                Process your documents and create embeddings for AI-powered chat
              </p>
              <button
                onClick={processDocuments}
                disabled={uploadedDocuments.length === 0 || isProcessing}
                className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
                  uploadedDocuments.length === 0 || isProcessing
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isProcessing ? (
                  <>
                    <Settings className="animate-spin h-4 w-4 mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Generate & Chat
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar - Existing Collections */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              <Database className="inline h-5 w-5 mr-2" />
              Your Collections
            </h3>

            {collections.length === 0 ? (
              <p className="text-gray-500 text-sm">
                No collections yet. Upload and process documents to create your first collection.
              </p>
            ) : (
              <div className="space-y-3">
                {collections.map((collection) => (
                  <div
                    key={collection.id}
                    className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50"
                  >
                    <h4 className="font-medium text-gray-900 text-sm">
                      {collection.name}
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">
                      {collection.document_count} documents
                    </p>
                    <div className="flex justify-between mt-2">
                      <button
                        onClick={() => openChat(collection.id)}
                        className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                      >
                        Chat
                      </button>
                      <button
                        onClick={() => deleteCollection(collection.id)}
                        className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}