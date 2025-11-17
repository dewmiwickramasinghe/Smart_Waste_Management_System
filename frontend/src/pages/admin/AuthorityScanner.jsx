import { useState, useEffect } from 'react'
import axios from '../../utils/axios'
import toast from 'react-hot-toast'
import { Camera, Keyboard, X, CheckCircle, User, MapPin, Calendar, Package, Trash2 } from 'lucide-react'
import QrScanner from 'react-qr-scanner'

const AuthorityScanner = () => {
  const [scanMethod, setScanMethod] = useState(null) // 'camera' or 'manual'
  const [qrCode, setQrCode] = useState('')
  const [showCamera, setShowCamera] = useState(false)
  const [cameraError, setCameraError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [userInfo, setUserInfo] = useState(null)
  const [collections, setCollections] = useState([])
  const [completingId, setCompletingId] = useState(null)

  const handleQRScan = (data) => {
    if (data) {
      setQrCode(data.text)
      setShowCamera(false)
      toast.success('QR Code scanned successfully!')
      handleSearch(data.text)
    }
  }

  const handleQRError = (err) => {
    console.error('QR Scan Error:', err)
    setCameraError('Failed to access camera. Please check permissions.')
  }

  const handleSearch = async (code = qrCode) => {
    if (!code.trim()) {
      toast.error('Please enter or scan a QR code')
      return
    }

    setLoading(true)
    try {
      const response = await axios.get(`/collections/scan-user-qr/${code.trim()}`)
      
      setUserInfo(response.data.data.user)
      setCollections(response.data.data.collections)
      
      if (response.data.data.collections.length === 0) {
        toast.info('User found but no accepted collection requests')
      } else {
        toast.success(`Found ${response.data.data.collections.length} accepted request(s)`)
      }
    } catch (error) {
      const message = error.response?.data?.message || 'User not found'
      toast.error(message)
      setUserInfo(null)
      setCollections([])
    } finally {
      setLoading(false)
    }
  }

  const handleMarkCompleted = async (collectionId) => {
    setCompletingId(collectionId)
    try {
      await axios.put(`/collections/${collectionId}/complete`)
      
      toast.success('Collection marked as completed! User notified and bin emptied.')
      
      // Trigger notification refresh event (for any logged-in user)
      window.dispatchEvent(new CustomEvent('refreshNotifications'))
      
      // Refresh collections
      handleSearch(qrCode)
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to mark as completed'
      toast.error(message)
    } finally {
      setCompletingId(null)
    }
  }

  const handleReset = () => {
    setScanMethod(null)
    setQrCode('')
    setShowCamera(false)
    setCameraError(null)
    setUserInfo(null)
    setCollections([])
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'in-progress': return 'bg-yellow-100 text-yellow-800'
      case 'completed': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Scan User's Bin QR Code</h1>
        <p className="text-gray-600">Scan or enter user's bin QR code to view and complete their collection requests</p>
      </div>

      {/* Scanner Section */}
      {!userInfo && (
        <div className="bg-white rounded-lg shadow-md p-6">
          {!scanMethod ? (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Choose Scan Method
              </h2>

              {/* Camera Scan */}
              <button
                onClick={() => {
                  setScanMethod('camera')
                  setShowCamera(true)
                }}
                className="w-full flex items-center justify-between p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                    <Camera className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Scan with Camera</h3>
                    <p className="text-sm text-gray-600">Scan user's bin QR code</p>
                  </div>
                </div>
              </button>

              {/* Manual Entry */}
              <button
                onClick={() => setScanMethod('manual')}
                className="w-full flex items-center justify-between p-6 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all group"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                    <Keyboard className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Enter Manually</h3>
                    <p className="text-sm text-gray-600">Type QR code manually</p>
                  </div>
                </div>
              </button>
            </div>
          ) : scanMethod === 'camera' ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Scan QR Code</h2>
                <button
                  onClick={() => {
                    setScanMethod(null)
                    setShowCamera(false)
                    setCameraError(null)
                    setQrCode('')
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Tip:</strong> Ask the user to show their bin QR code. Point camera at the code.
                </p>
              </div>

              {/* Camera View */}
              {showCamera && !cameraError && !qrCode && (
                <div className="relative">
                  <div className="overflow-hidden rounded-lg border-4 border-blue-500 bg-gray-900">
                    <QrScanner
                      delay={300}
                      onError={handleQRError}
                      onScan={handleQRScan}
                      style={{ width: '100%', height: 'auto' }}
                      constraints={{
                        video: { facingMode: 'environment' }
                      }}
                    />
                  </div>
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-white rounded-lg"></div>
                  </div>
                </div>
              )}

              {cameraError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-red-800">{cameraError}</p>
                </div>
              )}

              {qrCode && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Scanned QR Code
                  </label>
                  <div className="w-full px-4 py-3 bg-green-50 border border-green-300 rounded-lg text-green-800 font-mono break-all">
                    {qrCode}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Enter QR Code</h2>
                <button
                  onClick={() => {
                    setScanMethod(null)
                    setQrCode('')
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  User's Bin QR Code *
                </label>
                <input
                  type="text"
                  value={qrCode}
                  onChange={(e) => setQrCode(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Enter QR code from user's bin"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  autoFocus
                />
              </div>

              <button
                onClick={() => handleSearch()}
                disabled={loading || !qrCode.trim()}
                className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Searching...' : 'Search User'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* User Info and Collections */}
      {userInfo && (
        <div className="space-y-6">
          {/* User Info Card */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">User Information</h3>
              <button
                onClick={handleReset}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Scan Another
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Name</p>
                  <p className="font-medium text-gray-900">{userInfo.name}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="font-medium text-gray-900">{userInfo.address.street}, {userInfo.address.city}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Trash2 className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Bin QR Code</p>
                  <p className="font-medium text-gray-900 font-mono">{qrCode}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Package className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium text-gray-900">{userInfo.phone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Collections List */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Accepted Collection Requests ({collections.length})
            </h3>

            {collections.length === 0 ? (
              <div className="text-center py-8">
                <Package className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                <p className="text-gray-500">No accepted collection requests for this user</p>
              </div>
            ) : (
              <div className="space-y-4">
                {collections.map((collection) => (
                  <div
                    key={collection._id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-semibold text-gray-900 capitalize">
                            {collection.wasteType} Waste
                          </h4>
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(collection.status)}`}>
                            {collection.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          Quantity: {collection.quantity} {collection.unit}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">
                          {new Date(collection.preferredDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600 capitalize">
                          {collection.preferredTimeSlot}
                        </span>
                      </div>
                    </div>

                    {collection.notes && (
                      <p className="text-sm text-gray-600 mb-3">
                        Notes: {collection.notes}
                      </p>
                    )}

                    {/* Complete Button */}
                    {collection.status === 'confirmed' && (
                      <button
                        onClick={() => handleMarkCompleted(collection._id)}
                        disabled={completingId === collection._id}
                        className="w-full btn-primary flex items-center justify-center space-x-2 disabled:opacity-50"
                      >
                        <CheckCircle className="h-4 w-4" />
                        <span>
                          {completingId === collection._id ? 'Marking Complete...' : 'Mark as Completed'}
                        </span>
                      </button>
                    )}

                    {collection.status === 'in-progress' && (
                      <button
                        onClick={() => handleMarkCompleted(collection._id)}
                        disabled={completingId === collection._id}
                        className="w-full bg-yellow-600 text-white py-2 rounded-lg hover:bg-yellow-700 flex items-center justify-center space-x-2 disabled:opacity-50"
                      >
                        <CheckCircle className="h-4 w-4" />
                        <span>
                          {completingId === collection._id ? 'Completing...' : 'Complete Collection'}
                        </span>
                      </button>
                    )}

                    {collection.status === 'completed' && (
                      <div className="flex items-center justify-center space-x-2 text-green-600 py-2">
                        <CheckCircle className="h-5 w-5" />
                        <span className="font-medium">Collection Completed</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default AuthorityScanner

