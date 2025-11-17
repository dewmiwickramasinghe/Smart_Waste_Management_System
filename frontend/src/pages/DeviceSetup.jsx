import { useState, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import axios from '../utils/axios'
import toast from 'react-hot-toast'
import { Scan, Keyboard, ArrowRight, X, Camera } from 'lucide-react'
import QrScanner from 'react-qr-scanner'

const DeviceSetup = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [setupMethod, setSetupMethod] = useState(null) // 'qr', 'camera', or 'manual'
  const [qrCode, setQrCode] = useState('')
  const [deviceId, setDeviceId] = useState('')
  const [deviceName, setDeviceName] = useState('My Waste Bin')
  const [loading, setLoading] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const [cameraError, setCameraError] = useState(null)
  
  // Check if coming from signup
  const fromSignup = location.state?.fromSignup || false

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

  const handleScanQR = async () => {
    if (!qrCode.trim()) {
      toast.error('Please enter the QR code')
      return
    }

    setLoading(true)
    try {
      const response = await axios.post('/devices/bind', {
        qrCode: qrCode.trim(),
        deviceName
      })

      toast.success(response.data.message)
      navigate('/dashboard')
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to bind device'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleManualEntry = async () => {
    if (!deviceId.trim()) {
      toast.error('Please enter the device ID')
      return
    }

    setLoading(true)
    try {
      const response = await axios.post('/devices/bind-manual', {
        deviceId: deviceId.trim(),
        deviceName
      })

      toast.success(response.data.message)
      navigate('/dashboard')
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to bind device'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleSkipSetup = async () => {
    if (!fromSignup) {
      // Just go back
      navigate('/dashboard')
      return
    }

    setLoading(true)
    try {
      await axios.post('/devices/skip-setup')
      toast.success('You can set up your device later from your profile')
      navigate('/dashboard')
    } catch (error) {
      const message = error.response?.data?.message || 'An error occurred'
      toast.error(message)
      navigate('/dashboard')
    } finally {
      setLoading(false)
    }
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
            Link Your IoT Device
          </h1>
          <p className="text-gray-600">
            Connect your waste bin device to start tracking waste levels
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Setup Method Selection */}
          {!setupMethod && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Choose Setup Method
              </h2>

              {/* Camera QR Scan */}
              <button
                onClick={() => {
                  setSetupMethod('camera')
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

              {/* Manual QR Code Entry */}
              <button
                onClick={() => setSetupMethod('qr')}
                className="w-full flex items-center justify-between p-6 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all group"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                    <Scan className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Enter QR Code</h3>
                    <p className="text-sm text-gray-600">Type QR code manually</p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-purple-600 transition-colors" />
              </button>

              {/* Manual Entry */}
              <button
                onClick={() => setSetupMethod('manual')}
                className="w-full flex items-center justify-between p-6 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all group"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors">
                    <Keyboard className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Manual Entry</h3>
                    <p className="text-sm text-gray-600">Enter device ID manually</p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-green-600 transition-colors" />
              </button>

              {/* Skip Setup */}
              <button
                onClick={handleSkipSetup}
                disabled={loading}
                className="w-full py-3 text-gray-600 hover:text-gray-900 transition-colors"
              >
                {fromSignup ? 'Skip for now' : 'Cancel'}
              </button>
            </div>
          )}

          {/* Camera Scanner */}
          {setupMethod === 'camera' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Scan QR Code with Camera</h2>
                <button
                  onClick={() => {
                    setSetupMethod(null)
                    setShowCamera(false)
                    setCameraError(null)
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-800">
                  <strong>Tip:</strong> Point your camera at the QR code on your IoT device. 
                  Make sure the QR code is well-lit and clearly visible.
                </p>
              </div>

              {/* Camera View */}
              {showCamera && !cameraError && (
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Device Name (Optional)
                </label>
                <input
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  placeholder="e.g., Kitchen Bin, Backyard Bin"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex space-x-3">
                {qrCode ? (
                  <>
                    <button
                      onClick={handleScanQR}
                      disabled={loading}
                      className="flex-1 btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Linking...' : 'Link Device'}
                    </button>
                    <button
                      onClick={() => {
                        setQrCode('')
                        setShowCamera(true)
                      }}
                      className="px-6 py-3 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50"
                    >
                      Rescan
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setSetupMethod(null)}
                    className="w-full px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Back
                  </button>
                )}
              </div>
            </div>
          )}

          {/* QR Code Entry */}
          {setupMethod === 'qr' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Scan QR Code</h2>
                <button
                  onClick={() => setSetupMethod(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-800">
                  <strong>Tip:</strong> Find the QR code on your IoT waste bin device. 
                  You can scan it or enter the code manually.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Device Name (Optional)
                </label>
                <input
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  placeholder="e.g., Kitchen Bin, Backyard Bin"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  QR Code *
                </label>
                <input
                  type="text"
                  value={qrCode}
                  onChange={(e) => setQrCode(e.target.value)}
                  placeholder="Enter QR code from device"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleScanQR}
                  disabled={loading || !qrCode.trim()}
                  className="flex-1 btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Linking...' : 'Link Device'}
                </button>
                <button
                  onClick={() => setSetupMethod(null)}
                  className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Back
                </button>
              </div>
            </div>
          )}

          {/* Manual Entry */}
          {setupMethod === 'manual' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Manual Entry</h2>
                <button
                  onClick={() => setSetupMethod(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-green-800">
                  <strong>Tip:</strong> You can find the device ID on a sticker on your IoT waste bin device.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Device Name (Optional)
                </label>
                <input
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  placeholder="e.g., Kitchen Bin, Backyard Bin"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Device ID *
                </label>
                <input
                  type="text"
                  value={deviceId}
                  onChange={(e) => setDeviceId(e.target.value)}
                  placeholder="Enter device ID (e.g., WB-001)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleManualEntry}
                  disabled={loading || !deviceId.trim()}
                  className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Linking...' : 'Link Device'}
                </button>
                <button
                  onClick={() => setSetupMethod(null)}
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
          <h3 className="font-semibold text-gray-900 mb-2">What is an IoT Device?</h3>
          <p className="text-sm text-gray-600 mb-3">
            Your IoT waste bin device automatically tracks the waste volume in your bin 
            and sends real-time data to the system. This helps you:
          </p>
          <ul className="text-sm text-gray-600 space-y-2">
            <li className="flex items-start">
              <span className="text-green-600 mr-2">✓</span>
              <span>Monitor waste levels in real-time</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-600 mr-2">✓</span>
              <span>Get alerts when bin is almost full</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-600 mr-2">✓</span>
              <span>Schedule collections at the right time</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-600 mr-2">✓</span>
              <span>Track your waste patterns over time</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default DeviceSetup

