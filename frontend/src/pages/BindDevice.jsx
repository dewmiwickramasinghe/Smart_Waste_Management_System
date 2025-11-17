import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import axios from '../utils/axios'
import toast from 'react-hot-toast'
import { Scan, Keyboard, Camera, X, ArrowRight } from 'lucide-react'
import QrScanner from 'react-qr-scanner'

const BindDevice = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { updateUser } = useAuth()
  const [bindMethod, setBindMethod] = useState(null) // 'camera', 'manual', or null
  const [qrCode, setQrCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const [cameraError, setCameraError] = useState(null)
  const [userHasDevice, setUserHasDevice] = useState(false)
  
  // Check if coming from signup
  const fromSignup = location.state?.fromSignup || false

  useEffect(() => {
    // Fetch fresh user data from server to check if device is bound
    const checkDeviceStatus = async () => {
      try {
        const response = await axios.get('/auth/me')
        const user = response.data.data
        
        if (user.tagId) {
          setUserHasDevice(true)
          toast.error('You already have a device bound')
          navigate('/my-bin')
        }
      } catch (error) {
        console.error('Error checking device status:', error)
      }
    }
    
    checkDeviceStatus()
  }, [])

  const handleQRScan = (data) => {
    if (data) {
      setQrCode(data.text)
      setShowCamera(false)
      toast.success('QR Code scanned successfully!')
    }
  }

  const handleQRError = (err) => {
    console.error('QR Scan Error:', err)
    setCameraError('Failed to access camera. Please check permissions or enter code manually.')
  }

  const handleBindDevice = async () => {
    if (!qrCode.trim()) {
      toast.error('Please enter or scan a QR code')
      return
    }

    setLoading(true)
    try {
      const response = await axios.post('/auth/bind-device', {
        qrCode: qrCode.trim()
      })

      console.log('Bind response:', response.data)

      toast.success(response.data.message || 'Device bound successfully!')
      
      // Update localStorage with new user data
      const userData = response.data.data.user
      localStorage.setItem('user', JSON.stringify(userData))
      
      // Update user context with new tagId
      if (updateUser) {
        updateUser(userData)
      }
      
      // Small delay to ensure state updates
      setTimeout(() => {
        navigate('/my-bin')
      }, 500)
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to bind device'
      toast.error(message)
      console.error('Bind error:', error.response?.data)
    } finally {
      setLoading(false)
    }
  }

  const handleSkipSetup = () => {
    toast.success('You can bind your device later from "My Smart Bin" page')
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-green-600 rounded-full mb-4">
            <Scan className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Bind Your Smart Bin
          </h1>
          <p className="text-gray-600">
            Scan or enter the QR code from your waste bin device
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Method Selection */}
          {!bindMethod && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                How would you like to bind your device?
              </h2>

              {/* Camera Scan */}
              <button
                onClick={() => {
                  setBindMethod('camera')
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
                    <p className="text-sm text-gray-600">Use camera to scan QR code</p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
              </button>

              {/* Manual Entry */}
              <button
                onClick={() => setBindMethod('manual')}
                className="w-full flex items-center justify-between p-6 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all group"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                    <Keyboard className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Enter Manually</h3>
                    <p className="text-sm text-gray-600">Type QR code from device</p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-purple-600 transition-colors" />
              </button>

              {/* Skip Setup */}
              <button
                onClick={handleSkipSetup}
                className="w-full py-3 text-gray-600 hover:text-gray-900 transition-colors"
              >
                {fromSignup ? 'Skip for now, I\'ll do it later' : 'Cancel'}
              </button>
            </div>
          )}

          {/* Camera Scanner */}
          {bindMethod === 'camera' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Scan QR Code</h2>
                <button
                  onClick={() => {
                    setBindMethod(null)
                    setShowCamera(false)
                    setCameraError(null)
                    setQrCode('')
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-800">
                  <strong>Tip:</strong> Point your camera at the QR code on your waste bin device. 
                  Make sure the code is well-lit and clearly visible.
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

              {/* Camera Error */}
              {cameraError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-red-800">{cameraError}</p>
                </div>
              )}

              {/* Scanned QR Code Display */}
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

              <div className="flex space-x-3">
                {qrCode ? (
                  <>
                    <button
                      onClick={handleBindDevice}
                      disabled={loading}
                      className="flex-1 btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Binding Device...' : 'Bind Device'}
                    </button>
                    <button
                      onClick={() => {
                        setQrCode('')
                        setShowCamera(true)
                        setCameraError(null)
                      }}
                      className="px-6 py-3 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50"
                    >
                      Rescan
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setBindMethod(null)
                      setShowCamera(false)
                      setCameraError(null)
                    }}
                    className="w-full px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Back
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Manual Entry */}
          {bindMethod === 'manual' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Enter QR Code</h2>
                <button
                  onClick={() => {
                    setBindMethod(null)
                    setQrCode('')
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-purple-800">
                  <strong>Tip:</strong> Find the QR code on your waste bin device and enter 
                  the text/number below it manually.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Device QR Code *
                </label>
                <input
                  type="text"
                  value={qrCode}
                  onChange={(e) => setQrCode(e.target.value)}
                  placeholder="Enter QR code (e.g., WB-12345 or any code on your device)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  autoFocus
                />
                <p className="text-xs text-gray-500 mt-1">
                  This will be your unique device identifier
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleBindDevice}
                  disabled={loading || !qrCode.trim()}
                  className="flex-1 bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Binding Device...' : 'Bind Device'}
                </button>
                <button
                  onClick={() => {
                    setBindMethod(null)
                    setQrCode('')
                  }}
                  className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Back
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Info Card */}
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-900 mb-2">What is the QR Code?</h3>
          <p className="text-sm text-gray-600 mb-3">
            Your waste bin device has a unique QR code that identifies it in the system. 
            By binding this code to your account, you can:
          </p>
          <ul className="text-sm text-gray-600 space-y-2">
            <li className="flex items-start">
              <span className="text-green-600 mr-2">✓</span>
              <span>Track waste levels in real-time</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-600 mr-2">✓</span>
              <span>Get alerts when bin is full</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-600 mr-2">✓</span>
              <span>Schedule collections automatically</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-600 mr-2">✓</span>
              <span>View your waste management history</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default BindDevice

