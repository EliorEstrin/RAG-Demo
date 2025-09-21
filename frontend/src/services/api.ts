import axios from 'axios'
import {
  DocumentUploadResponse,
  ProcessDocumentsRequest,
  ProcessDocumentsResponse,
  ChatRequest,
  ChatResponse,
  AvailableModelsResponse,
  CollectionsResponse,
} from '../types/api'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const documentsApi = {
  uploadDocument: async (file: File): Promise<DocumentUploadResponse> => {
    const formData = new FormData()
    formData.append('file', file)

    const response = await api.post('/api/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  processDocuments: async (request: ProcessDocumentsRequest): Promise<ProcessDocumentsResponse> => {
    const response = await api.post('/api/documents/process', request)
    return response.data
  },

  getCollections: async (): Promise<CollectionsResponse> => {
    const response = await api.get('/api/documents/collections')
    return response.data
  },

  deleteCollection: async (collectionId: string): Promise<void> => {
    await api.delete(`/api/documents/collections/${collectionId}`)
  },

  getUploadedDocuments: async () => {
    const response = await api.get('/api/documents/')
    return response.data
  },
}

export const chatApi = {
  sendMessage: async (request: ChatRequest): Promise<ChatResponse> => {
    const response = await api.post('/api/chat/', request)
    return response.data
  },

  testCollection: async (collectionId: string) => {
    const response = await api.get(`/api/chat/collections/${collectionId}/test`)
    return response.data
  },
}

export const embeddingsApi = {
  getAvailableModels: async (): Promise<AvailableModelsResponse> => {
    const response = await api.get('/api/embeddings/models')
    return response.data
  },

  testProviders: async () => {
    const response = await api.get('/api/embeddings/providers/test')
    return response.data
  },
}

export default api