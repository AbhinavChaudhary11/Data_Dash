import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, FileText, Sparkles } from 'lucide-react'
import axios from 'axios'

export default function LandingPage() {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const handleFileUpload = async (file: File) => {
    if (!file) return

    const validExtensions = ['.csv', '.xlsx', '.xls']
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    
    if (!validExtensions.includes(ext)) {
      setError('Please upload a CSV or Excel file (.csv, .xlsx, .xls)')
      return
    }

    setIsUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      if (response.data.success && response.data.profile) {
        navigate(`/dashboard/${response.data.profile.id}`)
      } else {
        setError('Failed to process file. Please try again.')
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to upload file. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file) {
      handleFileUpload(file)
    }
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-10 h-10 text-accent-3" />
            <h1 className="text-5xl font-bold text-gray-800">Data Dash</h1>
          </div>
          <p className="text-xl text-muted">
            Transform your data into beautiful, interactive dashboards
          </p>
        </div>

        {/* Upload Area */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            relative border-2 border-dashed rounded-2xl p-16 text-center
            transition-all duration-300 cursor-pointer
            ${isDragging 
              ? 'border-accent-1 bg-accent-1/10 scale-[1.02]' 
              : 'border-gray-300 hover:border-accent-1 hover:bg-white/50'
            }
            ${isUploading ? 'pointer-events-none opacity-60' : ''}
            bg-white shadow-soft-lg
          `}
          onClick={() => document.getElementById('file-input')?.click()}
        >
          <input
            id="file-input"
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileInput}
            className="hidden"
            disabled={isUploading}
          />

          {isUploading ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 border-4 border-accent-1 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-muted text-lg">Processing your file...</p>
            </div>
          ) : (
            <>
              <Upload className="w-20 h-20 mx-auto mb-6 text-accent-1" />
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Drop a CSV or Excel file
              </h2>
              <p className="text-muted mb-6">
                We'll build a dashboard for you
              </p>
              <button className="px-6 py-3 bg-accent-1 text-white rounded-xl font-medium hover:bg-accent-1/90 transition-colors">
                Choose File
              </button>
              <p className="text-sm text-muted mt-4">
                Supports .csv, .xlsx, .xls files
              </p>
            </>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-6 p-4 bg-accent-2/20 border border-accent-2 rounded-xl text-red-600 text-center">
            {error}
          </div>
        )}

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="bg-white rounded-xl p-6 shadow-soft text-center">
            <FileText className="w-8 h-8 mx-auto mb-3 text-accent-1" />
            <h3 className="font-semibold text-gray-800 mb-2">Easy Upload</h3>
            <p className="text-sm text-muted">
              Simply drag and drop your CSV or Excel files
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-soft text-center">
            <Sparkles className="w-8 h-8 mx-auto mb-3 text-accent-3" />
            <h3 className="font-semibold text-gray-800 mb-2">AI-Powered</h3>
            <p className="text-sm text-muted">
              Get intelligent chart suggestions automatically
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-soft text-center">
            <Upload className="w-8 h-8 mx-auto mb-3 text-accent-2" />
            <h3 className="font-semibold text-gray-800 mb-2">Export Ready</h3>
            <p className="text-sm text-muted">
              Download your dashboard as a standalone app
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

