import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from '../utils/axios'
import { QrCode, Download, Printer, Copy } from 'lucide-react'
import toast from 'react-hot-toast'

const QRTag = () => {
  const { user } = useAuth()
  const [binTag, setBinTag] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBinTag()
  }, [])

  const fetchBinTag = async () => {
    try {
      const response = await axios.get('/auth/me')
      if (response.data.data.binTag) {
        setBinTag(response.data.data.binTag)
      }
    } catch (error) {
      console.error('Error fetching bin tag:', error)
    } finally {
      setLoading(false)
    }
  }

  const downloadQRCode = async () => {
    try {
      const response = await axios.get(`/api/uploads/qr-tag-${binTag.tagCode}.pdf`, {
        responseType: 'blob'
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `qr-tag-${binTag.tagCode}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      
      toast.success('QR tag downloaded successfully!')
    } catch (error) {
      console.error('Error downloading QR code:', error)
      toast.error('Failed to download QR tag')
    }
  }

  const copyTagCode = () => {
    navigator.clipboard.writeText(binTag.tagCode)
    toast.success('Tag code copied to clipboard!')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!binTag) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center">
          <div className="text-red-600 mb-4">
            <QrCode className="mx-auto h-12 w-12" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No QR Tag Found</h2>
          <p className="text-gray-600 mb-4">
            You don't have a QR tag assigned to your account. Please contact support to get your bin QR tag.
          </p>
          <button className="btn-primary">
            Contact Support
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Your Bin QR Tag</h1>
        <p className="text-gray-600 mt-2">
          Download and attach this QR tag to your waste bin for easy identification.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* QR Code Display */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900">QR Tag Preview</h2>
          </div>
          
          <div className="text-center space-y-6">
            <div className="bg-white p-8 rounded-lg border-2 border-gray-200 inline-block">
              <img 
                src={binTag.qrCodeImage} 
                alt="QR Code" 
                className="w-48 h-48 mx-auto"
              />
            </div>
            
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Tag Code</p>
              <div className="flex items-center justify-center space-x-2">
                <p className="text-lg font-mono font-bold text-gray-900">{binTag.tagCode}</p>
                <button
                  onClick={copyTagCode}
                  className="p-1 text-gray-400 hover:text-gray-600"
                  title="Copy tag code"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="text-left space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Status:</span>
                <span className={`text-sm font-medium capitalize ${
                  binTag.status === 'active' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {binTag.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Bin Type:</span>
                <span className="text-sm font-medium capitalize">{binTag.binType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Capacity:</span>
                <span className="text-sm font-medium">{binTag.capacity}L</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Location:</span>
                <span className="text-sm font-medium text-right max-w-xs">{binTag.location}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Instructions and Actions */}
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold text-gray-900">Instructions</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                  1
                </div>
                <p className="text-sm text-gray-700">
                  Download the QR tag PDF using the button below
                </p>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                  2
                </div>
                <p className="text-sm text-gray-700">
                  Print the QR tag on waterproof material or laminate it
                </p>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                  3
                </div>
                <p className="text-sm text-gray-700">
                  Attach the QR tag to your waste bin in a visible location
                </p>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                  4
                </div>
                <p className="text-sm text-gray-700">
                  Keep a backup copy of your tag code for reference
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold text-gray-900">Actions</h2>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={downloadQRCode}
                className="btn-primary w-full flex items-center justify-center space-x-2"
              >
                <Download className="h-5 w-5" />
                <span>Download QR Tag PDF</span>
              </button>
              
              <button
                onClick={() => window.print()}
                className="btn-secondary w-full flex items-center justify-center space-x-2"
              >
                <Printer className="h-5 w-5" />
                <span>Print QR Tag</span>
              </button>
              
              <div className="bg-yellow-50 p-4 rounded-lg">
                <p className="text-sm text-yellow-800">
                  <strong>Important:</strong> If your QR tag is lost or damaged, 
                  contact support immediately to get a replacement.
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold text-gray-900">User Information</h2>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Name:</span>
                <span className="text-sm font-medium">{user?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Email:</span>
                <span className="text-sm font-medium">{user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Phone:</span>
                <span className="text-sm font-medium">{user?.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Account Type:</span>
                <span className="text-sm font-medium capitalize">{user?.role}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default QRTag
