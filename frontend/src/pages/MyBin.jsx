import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../utils/axios'
import toast from 'react-hot-toast'
import QRCode from 'react-qr-code'
import {
  Trash2,
  Battery,
  Signal,
  Calendar,
  TrendingUp,
  AlertTriangle,
  Settings,
  Plus,
  Minus,
  RefreshCw,
  Download
} from 'lucide-react'

const MyBin = () => {
  const navigate = useNavigate()
  const [bin, setBin] = useState(null)
  const [loading, setLoading] = useState(true)
  const [volumeHistory, setVolumeHistory] = useState([])
  const [showSettings, setShowSettings] = useState(false)
  const [updatingVolume, setUpdatingVolume] = useState(false)
  const [settingsForm, setSettingsForm] = useState({
    alertThreshold: 80,
    autoCollectionRequest: false,
    notificationsEnabled: true
  })

  useEffect(() => {
    fetchBin()
  }, [])

  const fetchBin = async () => {
    try {
      const response = await axios.get('/auth/me')
      const userData = response.data.data
      
      console.log('Response data:', response.data)
      
      // Handle nested user object structure
      const user = userData.user || userData
      const tagId = user.tagId
      
      console.log('User:', user)
      console.log('User tagId:', tagId)
      
      if (!tagId) {
        console.log('No tagId found')
        setBin(null)
        setLoading(false)
        return
      }

      console.log('Fetching bin tag:', tagId)
      
      // Fetch bin tag details
      const binResponse = await axios.get(`/collections/bin-tag/${tagId}`)
      const binData = binResponse.data.data
      
      console.log('Bin data:', binData)
      setBin(binData)
      
      setSettingsForm({
        alertThreshold: binData.settings?.alertThreshold || 80,
        autoCollectionRequest: binData.settings?.autoCollectionRequest || false,
        notificationsEnabled: binData.settings?.notificationsEnabled || true
      })
      
      // Fetch volume history if available
      if (binData.volumeHistory && binData.volumeHistory.length > 0) {
        setVolumeHistory(binData.volumeHistory.slice(-50).reverse())
      }
    } catch (error) {
      console.error('Error fetching bin:', error)
      if (error.response?.status === 404) {
        toast.error('Bin tag not found. Please try binding your device again.')
      }
      setBin(null)
    } finally {
      setLoading(false)
    }
  }

  const handleVolumeChange = async (change) => {
    if (!bin || updatingVolume) return // Prevent rapid clicks

    const newVolume = Math.max(0, Math.min(100, bin.currentVolume + change))
    const previousVolume = bin.currentVolume
    
    setUpdatingVolume(true)
    try {
      const response = await axios.put(`/collections/bin-tag/${bin.tagCode}/volume`, { 
        volume: newVolume 
      })
      
      setBin(response.data.data)
      
      // Check if threshold was crossed
      const threshold = bin.settings?.alertThreshold || 80
      if (previousVolume < threshold && newVolume >= threshold) {
        toast.success(`Volume updated - Notification sent! Bin is ${newVolume}% full`)
        
        // Trigger a custom event to refresh notifications in Header
        window.dispatchEvent(new CustomEvent('refreshNotifications'))
      } else if (response.data.data.alerts && response.data.data.alerts.some(a => !a.isResolved)) {
        toast.success('Volume updated - New alert generated!')
        fetchBin()
      } else {
        toast.success('Volume updated')
      }
      
      // Refresh history
      if (response.data.data.volumeHistory) {
        setVolumeHistory(response.data.data.volumeHistory.slice(-50).reverse())
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update volume'
      toast.error(message)
      console.error('Volume update error:', error)
    } finally {
      setUpdatingVolume(false)
    }
  }

  const handleSaveSettings = async () => {
    try {
      const response = await axios.put(`/collections/bin-tag/${bin.tagCode}/settings`, settingsForm)
      
      setBin(response.data.data)
      setShowSettings(false)
      toast.success('Settings updated successfully')
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update settings'
      toast.error(message)
    }
  }

  const handleResolveAlert = async (alertId) => {
    try {
      await axios.put(`/collections/bin-tag/${bin.tagCode}/alerts/${alertId}/resolve`)
      toast.success('Alert resolved')
      fetchBin()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resolve alert'
      toast.error(message)
    }
  }

  const downloadQRCode = () => {
    const svg = document.getElementById('qr-code-svg')
    const svgData = new XMLSerializer().serializeToString(svg)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)
      const pngFile = canvas.toDataURL('image/png')
      
      const downloadLink = document.createElement('a')
      downloadLink.download = `bin-qr-${bin.tagCode}.png`
      downloadLink.href = pngFile
      downloadLink.click()
      
      toast.success('QR Code downloaded!')
    }
    
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)))
  }

  const getVolumeColor = (volume) => {
    if (volume >= 90) return 'bg-red-500'
    if (volume >= 70) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getAlertColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 border-red-500 text-red-800'
      case 'high': return 'bg-orange-100 border-orange-500 text-orange-800'
      case 'medium': return 'bg-yellow-100 border-yellow-500 text-yellow-800'
      default: return 'bg-blue-100 border-blue-500 text-blue-800'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!bin) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 className="h-8 w-8 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Device Bound</h2>
          <p className="text-gray-600 mb-6">
            You haven't bound your smart bin device yet. Bind your device to start tracking waste levels.
          </p>
          <button
            onClick={() => navigate('/bind-device')}
            className="btn-primary px-6 py-3"
          >
            Bind Your Device Now
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Smart Bin</h1>
          <p className="text-gray-600">Monitor and manage your waste bin</p>
        </div>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="btn-secondary flex items-center space-x-2"
        >
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </button>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Bin Settings</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Alert Threshold ({settingsForm.alertThreshold}%)
              </label>
              <input
                type="range"
                min="50"
                max="100"
                value={settingsForm.alertThreshold}
                onChange={(e) => setSettingsForm({...settingsForm, alertThreshold: parseInt(e.target.value)})}
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                Get notified when waste level reaches this percentage
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium text-gray-900">Auto Collection Request</label>
                <p className="text-xs text-gray-500">Automatically request collection when threshold is reached</p>
              </div>
              <input
                type="checkbox"
                checked={settingsForm.autoCollectionRequest}
                onChange={(e) => setSettingsForm({...settingsForm, autoCollectionRequest: e.target.checked})}
                className="h-5 w-5 text-blue-600 rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium text-gray-900">Notifications Enabled</label>
                <p className="text-xs text-gray-500">Receive notifications for alerts</p>
              </div>
              <input
                type="checkbox"
                checked={settingsForm.notificationsEnabled}
                onChange={(e) => setSettingsForm({...settingsForm, notificationsEnabled: e.target.checked})}
                className="h-5 w-5 text-blue-600 rounded"
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                onClick={handleSaveSettings}
                className="btn-primary px-6 py-2"
              >
                Save Settings
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="btn-secondary px-6 py-2"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code and Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* QR Code */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Your Bin QR Code</h3>
          <div className="flex flex-col items-center">
            <div className="bg-white p-4 rounded-lg border-2 border-gray-200" id="qr-code-svg">
              <QRCode value={bin.tagCode} size={200} />
            </div>
            <p className="mt-4 text-sm font-mono text-gray-600 break-all text-center">{bin.tagCode}</p>
            <button
              onClick={downloadQRCode}
              className="mt-4 btn-secondary flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Download QR Code</span>
            </button>
          </div>
        </div>

        {/* Device Status Grid */}
        <div className="space-y-4">
          {/* Bin Status */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Bin Status</h3>
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <p className="text-sm text-gray-600">Type: {bin.binType}</p>
            <p className="text-sm text-gray-600">Location: {bin.location}</p>
            <p className="text-sm text-gray-600">Capacity: {bin.capacity}L</p>
          </div>

          {/* Battery & Signal */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex items-center justify-between mb-2">
                <Battery className={`h-5 w-5 ${bin.batteryLevel > 20 ? 'text-green-600' : 'text-red-600'}`} />
                <span className="text-sm font-medium">{bin.batteryLevel}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${bin.batteryLevel > 20 ? 'bg-green-600' : 'bg-red-600'}`}
                  style={{ width: `${bin.batteryLevel}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex items-center justify-between mb-2">
                <Signal className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium">{bin.signalStrength}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="h-2 rounded-full bg-blue-600"
                  style={{ width: `${bin.signalStrength}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Waste Level Control */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Waste Level</h3>
            <p className="text-sm text-gray-600">Manually adjust waste volume (Simulating IoT)</p>
          </div>
          <button
            onClick={fetchBin}
            className="text-blue-600 hover:text-blue-700"
          >
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>

        {/* Volume Display */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-3xl font-bold text-gray-900">{bin.currentVolume}%</span>
            <span className="text-sm text-gray-600">
              {bin.currentVolume >= 90 ? 'Full' : bin.currentVolume >= 70 ? 'High' : bin.currentVolume >= 40 ? 'Medium' : 'Low'}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div 
              className={`h-4 rounded-full transition-all duration-300 ${getVolumeColor(bin.currentVolume)}`}
              style={{ width: `${bin.currentVolume}%` }}
            ></div>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={() => handleVolumeChange(-10)}
            disabled={bin.currentVolume === 0 || updatingVolume}
            className="flex items-center space-x-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Minus className="h-5 w-5" />
            <span>-10%</span>
          </button>
          
          <button
            onClick={() => handleVolumeChange(-5)}
            disabled={bin.currentVolume === 0 || updatingVolume}
            className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            -5%
          </button>
          
          <button
            onClick={() => handleVolumeChange(5)}
            disabled={bin.currentVolume === 100 || updatingVolume}
            className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            +5%
          </button>
          
          <button
            onClick={() => handleVolumeChange(10)}
            disabled={bin.currentVolume === 100 || updatingVolume}
            className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="h-5 w-5" />
            <span>+10%</span>
          </button>
        </div>
      </div>

      {/* Alerts */}
      {bin.alerts && bin.alerts.filter(alert => !alert.isResolved).length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Alerts</h3>
          <div className="space-y-3">
            {bin.alerts.filter(alert => !alert.isResolved).map((alert) => (
              <div
                key={alert._id}
                className={`flex items-center justify-between p-4 border-l-4 rounded-lg ${getAlertColor(alert.severity)}`}
              >
                <div className="flex items-center space-x-3">
                  <AlertTriangle className="h-5 w-5" />
                  <div>
                    <p className="font-medium">{alert.message}</p>
                    <p className="text-xs">{new Date(alert.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleResolveAlert(alert._id)}
                  className="px-4 py-2 bg-white rounded-lg hover:bg-gray-50 text-sm font-medium"
                >
                  Resolve
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Volume History */}
      {volumeHistory.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-2">
            {volumeHistory.slice(0, 10).map((record, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100">
                <div className="flex items-center space-x-3">
                  <TrendingUp className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {new Date(record.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-gray-900">{record.volume}%</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    record.source === 'iot' ? 'bg-blue-100 text-blue-800' : 
                    record.source === 'manual' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {record.source}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Last Sync */}
      <div className="text-center text-sm text-gray-500">
        <Calendar className="h-4 w-4 inline mr-1" />
        Last synced: {new Date(bin.lastSyncTime).toLocaleString()}
      </div>
    </div>
  )
}

export default MyBin

