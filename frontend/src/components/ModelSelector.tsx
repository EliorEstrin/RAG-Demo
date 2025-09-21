import React, { useState, useEffect } from 'react'
import { ChevronDown, Brain, Zap } from 'lucide-react'
import { EmbeddingModelInfo, LLMModelInfo, EmbeddingProvider, LLMProvider } from '../types/api'
import { embeddingsApi } from '../services/api'

interface ModelSelectorProps {
  selectedEmbeddingProvider: EmbeddingProvider
  selectedEmbeddingModel: string
  selectedLLMProvider: LLMProvider
  selectedLLMModel: string
  onEmbeddingChange: (provider: EmbeddingProvider, model: string) => void
  onLLMChange: (provider: LLMProvider, model: string) => void
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedEmbeddingProvider,
  selectedEmbeddingModel,
  selectedLLMProvider,
  selectedLLMModel,
  onEmbeddingChange,
  onLLMChange,
}) => {
  const [embeddingModels, setEmbeddingModels] = useState<EmbeddingModelInfo[]>([])
  const [llmModels, setLLMModels] = useState<LLMModelInfo[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await embeddingsApi.getAvailableModels()
        setEmbeddingModels(response.embedding_models)
        setLLMModels(response.llm_models)
      } catch (error) {
        console.error('Failed to fetch models:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchModels()
  }, [])

  const handleEmbeddingModelChange = (modelName: string) => {
    const model = embeddingModels.find(m => m.model_name === modelName)
    if (model) {
      onEmbeddingChange(model.provider as EmbeddingProvider, modelName)
    }
  }

  const handleLLMModelChange = (modelName: string) => {
    const model = llmModels.find(m => m.model_name === modelName)
    if (model) {
      onLLMChange(model.provider as LLMProvider, modelName)
    }
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Embedding Model Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <Brain className="inline h-4 w-4 mr-1" />
          Embedding Model
        </label>
        <div className="relative">
          <select
            value={selectedEmbeddingModel}
            onChange={(e) => handleEmbeddingModelChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
          >
            {embeddingModels.map((model) => (
              <option key={model.model_name} value={model.model_name}>
                {model.model_name} ({model.provider})
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-2.5 h-5 w-5 text-gray-400 pointer-events-none" />
        </div>
        {selectedEmbeddingModel && (
          <div className="mt-2 p-2 bg-gray-50 rounded-md">
            <p className="text-xs text-gray-600">
              {embeddingModels.find(m => m.model_name === selectedEmbeddingModel)?.description}
            </p>
            {embeddingModels.find(m => m.model_name === selectedEmbeddingModel)?.dimensions && (
              <p className="text-xs text-gray-500 mt-1">
                Dimensions: {embeddingModels.find(m => m.model_name === selectedEmbeddingModel)?.dimensions}
              </p>
            )}
          </div>
        )}
      </div>

      {/* LLM Model Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <Zap className="inline h-4 w-4 mr-1" />
          Language Model
        </label>
        <div className="relative">
          <select
            value={selectedLLMModel}
            onChange={(e) => handleLLMModelChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
          >
            {llmModels.length === 0 ? (
              <option disabled>No LLM models available - check API keys</option>
            ) : (
              llmModels.map((model) => (
                <option key={model.model_name} value={model.model_name}>
                  {model.model_name} ({model.provider})
                </option>
              ))
            )}
          </select>
          <ChevronDown className="absolute right-2 top-2.5 h-5 w-5 text-gray-400 pointer-events-none" />
        </div>
        {selectedLLMModel && llmModels.length > 0 && (
          <div className="mt-2 p-2 bg-gray-50 rounded-md">
            <p className="text-xs text-gray-600">
              {llmModels.find(m => m.model_name === selectedLLMModel)?.description}
            </p>
            {llmModels.find(m => m.model_name === selectedLLMModel)?.context_length && (
              <p className="text-xs text-gray-500 mt-1">
                Context: {llmModels.find(m => m.model_name === selectedLLMModel)?.context_length?.toLocaleString()} tokens
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}