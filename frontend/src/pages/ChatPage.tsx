import React, { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Send, Bot, User, ArrowLeft, Settings2, FileText } from 'lucide-react'
import { ChatMessage, LLMProvider, LLMModelInfo } from '../types/api'
import { chatApi, embeddingsApi } from '../services/api'

export const ChatPage: React.FC = () => {
  const { collectionId } = useParams<{ collectionId: string }>()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [currentMessage, setCurrentMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [collectionInfo, setCollectionInfo] = useState<any>(null)
  const [selectedLLMProvider, setSelectedLLMProvider] = useState<LLMProvider>('openai')
  const [selectedLLMModel, setSelectedLLMModel] = useState<string>('gpt-3.5-turbo')
  const [availableLLMs, setAvailableLLMs] = useState<LLMModelInfo[]>([])
  const [showSources, setShowSources] = useState<{ [key: string]: boolean }>({})

  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (collectionId) {
      checkCollection()
      loadAvailableModels()
    }
  }, [collectionId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const checkCollection = async () => {
    if (!collectionId) return

    try {
      const info = await chatApi.testCollection(collectionId)
      setCollectionInfo(info)
    } catch (error) {
      console.error('Failed to check collection:', error)
    }
  }

  const loadAvailableModels = async () => {
    try {
      const response = await embeddingsApi.getAvailableModels()
      setAvailableLLMs(response.llm_models)

      // Set default model if available
      if (response.llm_models.length > 0) {
        const defaultModel = response.llm_models.find(m => m.provider === 'openai') || response.llm_models[0]
        setSelectedLLMProvider(defaultModel.provider as LLMProvider)
        setSelectedLLMModel(defaultModel.model_name)
      }
    } catch (error) {
      console.error('Failed to load models:', error)
    }
  }

  const sendMessage = async () => {
    if (!currentMessage.trim() || !collectionId || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: currentMessage,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setCurrentMessage('')
    setIsLoading(true)

    try {
      const response = await chatApi.sendMessage({
        message: currentMessage,
        collection_id: collectionId,
        llm_provider: selectedLLMProvider,
        llm_model: selectedLLMModel,
        max_results: 5
      })

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.response,
        sources: response.sources,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Failed to send message:', error)

      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your message. Please try again.',
        timestamp: new Date()
      }

      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const toggleSources = (messageId: string) => {
    setShowSources(prev => ({
      ...prev,
      [messageId]: !prev[messageId]
    }))
  }

  const handleLLMModelChange = (modelName: string) => {
    const model = availableLLMs.find(m => m.model_name === modelName)
    if (model) {
      setSelectedLLMProvider(model.provider as LLMProvider)
      setSelectedLLMModel(modelName)
    }
  }

  if (!collectionId) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Collection not found</p>
        <Link to="/" className="text-blue-600 hover:underline mt-2 inline-block">
          Back to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Link to="/" className="mr-4 p-2 hover:bg-gray-100 rounded">
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Chat with Documents</h1>
              {collectionInfo && (
                <p className="text-sm text-gray-500">
                  {collectionInfo.document_count} documents • Collection: {collectionId.split('_')[0]}
                </p>
              )}
            </div>
          </div>

          {/* Model Selector */}
          <div className="flex items-center space-x-3">
            <Settings2 className="h-4 w-4 text-gray-400" />
            <select
              value={selectedLLMModel}
              onChange={(e) => handleLLMModelChange(e.target.value)}
              className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {availableLLMs.map((model) => (
                <option key={model.model_name} value={model.model_name}>
                  {model.model_name} ({model.provider})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <Bot className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Start a conversation
              </h3>
              <p className="text-gray-500">
                Ask questions about your uploaded documents. I'll search through them and provide relevant answers.
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-3xl ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar */}
                <div className={`flex-shrink-0 ${message.role === 'user' ? 'ml-3' : 'mr-3'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    message.role === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {message.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                </div>

                {/* Message Content */}
                <div className={`rounded-lg px-4 py-2 ${
                  message.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white border border-gray-200'
                }`}>
                  <p className="whitespace-pre-wrap">{message.content}</p>

                  {/* Sources */}
                  {message.sources && message.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <button
                        onClick={() => toggleSources(message.id)}
                        className="text-sm text-gray-600 hover:text-gray-800 flex items-center"
                      >
                        <FileText className="h-4 w-4 mr-1" />
                        {message.sources.length} source{message.sources.length !== 1 ? 's' : ''}
                        {showSources[message.id] ? ' (hide)' : ' (show)'}
                      </button>

                      {showSources[message.id] && (
                        <div className="mt-2 space-y-2">
                          {message.sources.map((source, index) => (
                            <div key={index} className="bg-gray-50 rounded p-2 text-sm">
                              <div className="font-medium text-gray-900 mb-1">
                                {source.filename}
                                {source.similarity_score && (
                                  <span className="ml-2 text-xs text-gray-500">
                                    ({Math.round(source.similarity_score * 100)}% match)
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-600 text-xs">{source.content_preview}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="flex mr-3">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                  <Bot className="h-4 w-4 text-gray-600" />
                </div>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg px-4 py-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white border-t px-4 py-3">
        <div className="max-w-4xl mx-auto">
          <div className="flex space-x-3">
            <div className="flex-1">
              <textarea
                value={currentMessage}
                onChange={(e) => setCurrentMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question about your documents..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={1}
                disabled={isLoading}
              />
            </div>
            <button
              onClick={sendMessage}
              disabled={!currentMessage.trim() || isLoading}
              className={`px-4 py-2 rounded-md text-white font-medium ${
                !currentMessage.trim() || isLoading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-500 hover:bg-blue-600'
              }`}
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}