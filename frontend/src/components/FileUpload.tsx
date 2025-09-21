import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react'
import { Document } from '../types/api'
import { documentsApi } from '../services/api'

interface FileUploadProps {
  onFilesUploaded: (documents: Document[]) => void
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesUploaded }) => {
  const [uploadedFiles, setUploadedFiles] = useState<Document[]>([])
  const [isUploading, setIsUploading] = useState(false)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setIsUploading(true)
    const newDocuments: Document[] = []

    for (const file of acceptedFiles) {
      try {
        const response = await documentsApi.uploadDocument(file)
        const document: Document = {
          id: response.id,
          filename: response.filename,
          file_type: response.file_type,
          size: response.size,
          status: 'uploaded'
        }
        newDocuments.push(document)
      } catch (error) {
        console.error(`Failed to upload ${file.name}:`, error)
        // Add failed document to show error state
        newDocuments.push({
          id: `failed-${Date.now()}`,
          filename: file.name,
          file_type: file.name.split('.').pop() || '',
          size: file.size,
          status: 'failed'
        })
      }
    }

    const updatedFiles = [...uploadedFiles, ...newDocuments]
    setUploadedFiles(updatedFiles)
    onFilesUploaded(updatedFiles)
    setIsUploading(false)
  }, [uploadedFiles, onFilesUploaded])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: isUploading
  })

  const removeFile = (id: string) => {
    const updatedFiles = uploadedFiles.filter(file => file.id !== id)
    setUploadedFiles(updatedFiles)
    onFilesUploaded(updatedFiles)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="w-full space-y-4">
      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} />
        <Upload className={`mx-auto h-12 w-12 mb-4 ${isDragActive ? 'text-blue-500' : 'text-gray-400'}`} />

        {isUploading ? (
          <div>
            <p className="text-sm font-medium text-gray-900 mb-1">Uploading files...</p>
            <p className="text-xs text-gray-500">Please wait while files are being uploaded</p>
          </div>
        ) : isDragActive ? (
          <div>
            <p className="text-sm font-medium text-blue-600 mb-1">Drop files here</p>
            <p className="text-xs text-blue-500">Release to upload your documents</p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-medium text-gray-900 mb-1">
              Drag & drop files here, or click to select
            </p>
            <p className="text-xs text-gray-500">
              Supports PDF, TXT, MD, and DOCX files up to 10MB
            </p>
          </div>
        )}
      </div>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-gray-900">Uploaded Files</h3>
          <div className="space-y-2">
            {uploadedFiles.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <File className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{file.filename}</p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(file.size)} • {file.file_type.toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {file.status === 'uploaded' && (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  )}
                  {file.status === 'failed' && (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  )}
                  <button
                    onClick={() => removeFile(file.id)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <X className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}