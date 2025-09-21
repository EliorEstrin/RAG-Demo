export interface Document {
  id: string
  filename: string
  file_type: string
  size: number
  status: 'uploaded' | 'processed' | 'failed'
}

export interface DocumentUploadResponse {
  id: string
  filename: string
  file_type: string
  size: number
  status: string
  message: string
}

export interface ProcessDocumentsRequest {
  document_ids: string[]
  embedding_provider: EmbeddingProvider
  embedding_model?: string
}

export interface ProcessDocumentsResponse {
  status: string
  processed_count: number
  failed_count: number
  collection_id: string
  message: string
}

export interface ChatRequest {
  message: string
  collection_id: string
  llm_provider: LLMProvider
  llm_model?: string
  max_results?: number
}

export interface ChatResponse {
  response: string
  sources: ChatSource[]
  metadata: Record<string, any>
}

export interface ChatSource {
  chunk_id: string
  filename: string
  file_type: string
  content_preview: string
  similarity_score?: number
}

export interface EmbeddingModelInfo {
  provider: string
  model_name: string
  description: string
  dimensions?: number
}

export interface LLMModelInfo {
  provider: string
  model_name: string
  description: string
  context_length?: number
}

export interface AvailableModelsResponse {
  embedding_models: EmbeddingModelInfo[]
  llm_models: LLMModelInfo[]
}

export interface CollectionInfo {
  id: string
  name: string
  document_count: number
  created_at: string
  embedding_model?: string
}

export interface CollectionsResponse {
  collections: CollectionInfo[]
}

export type EmbeddingProvider = 'openai' | 'sentence-transformers' | 'huggingface'
export type LLMProvider = 'openai' | 'gemini' | 'anthropic'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: ChatSource[]
  timestamp: Date
}