import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../utils/axios'
import toast from 'react-hot-toast'
import {
  Trash2,
  Battery,
  Signal,
  Calendar,
  TrendingUp,
  AlertTriangle,
  Settings,
  Unlink,
  Plus,
  Minus,
  RefreshCw,
  Bell,
  BellOff
} from 'lucide-react'

const MyDevice = () => {
  const navigate = useNavigate()
  const [device, setDevice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [volumeHistory, setVolumeHistory] = useState([])
  const [showSettings, setShowSettings] = useState(false)
  const [settingsForm, setSettingsForm] = useState({
    deviceName: '',
    alertThreshold: 80,
    autoCollectionRequest: false,
    notificationsEnabled: true
  })

  useEffect(() => {
    fetchDevice()
    fetchVolumeHistory()
  }, [])

  const fetchDevice = async () => {
    try {
      const response = await axios.get('/devices/my-device')
      
      if (!response.data.data) {
        // No device linked
        setDevice(null)
      } else {
        setDevice(response.data.data)
        setSettingsForm({
          deviceName: response.data.data.deviceName,
          alertThreshold: response.data.data.settings.alertThreshold,
          autoCollectionRequest: response.data.data.settings.autoCollectionRequest,
          notificationsEnabled: response.data.data.settings.notificationsEnabled
        })
      }
    } catch (error) {
      console.error('Error fetching device:', error)
      toast.error('Failed to load device')
    } finally {
      setLoading(false)
    }
  }

  const fetchVolumeHistory = async () => {
    try {
      const response = await axios.get('/devices/history')
      setVolumeHistory(response.data.data || [])
    } catch (error) {
      console.error('Error fetching volume history:', error)
    }
  }

  const handleVolumeChange = async (change) => {
    if (!device) return

    const newVolume = Math.max(0, Math.min(100, device.currentVolume + change))
    
    try {
      const response = await axios.put('/devices/volume', { volume: newVolume })
      
      setDevice({
        ...device,
        currentVolume: response.data.data.currentVolume
      })
      
      // Check for new alerts
      if (response.data.data.alerts && response.data.data.alerts.length > 0) {
        toast.success('Volume updated')
        fetchDevice() // Refresh to get new alerts
      } else {
        toast.success('Volume updated')
      }
      
      fetchVolumeHistory()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update volume'
      toast.error(message)
    }
  }

  const handleSaveSettings = async () => {
    try {
      const response = await axios.put('/devices/settings', settingsForm)
      
      setDevice(response.data.data)
      setShowSettings(false)
      toast.success('Settings updated successfully')
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update settings'
      toast.error(message)
    }
  }

  const handleUnbindDevice = async () => {
    if (!confirm('Are you sure you want to unbind this device? You can bind a new device later.')) {
      return
    }

    try {
      await axios.post('/devices/unbind')
      toast.success('Device unlinked successfully')
      setDevice(null)
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to unbind device'
      toast.error(message)
    }
  }

  const handleResolveAlert = async (alertId) => {
    try {
      await axios.put(`/devices/alerts/${alertId}/resolve`)
      toast.success('Alert resolved')
      fetchDevice()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resolve alert'
      toast.error(message)
    }
  }

  const getVolumeColor = (volume) => {
    if (volume >= 90) return 'bg-red-500'
    if (volume >= 70) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getAlertIcon = (type) => {
    return <AlertTriangle className="h-5 w-5" />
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

  if (!device) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 className="h-8 w-8 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Device Linked</h2>
          <p className="text-gray-600 mb-6">
            You don't have any IoT device linked to your account yet. 
            Link a device to start tracking your waste levels.
          </p>
          <button
            onClick={() => navigate('/device-setup')}
            className="btn-primary px-6 py-3"
          >
            Link Device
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
          <h1 className="text-2xl font-bold text-gray-900">My IoT Device</h1>
          <p className="text-gray-600">Monitor and manage your waste bin device</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="btn-secondary flex items-center space-x-2"
          >
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </button>
          <button
            onClick={handleUnbindDevice}
            className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 flex items-center space-x-2"
          >
            <Unlink className="h-4 w-4" />
            <span>Unbind</span>
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Device Settings</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Device Name
              </label>
              <input
                type="text"
                value={settingsForm.deviceName}
                onChange={(e) => setSettingsForm({...settingsForm, deviceName: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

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

      {/* Device Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Device Status */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Device Status</h3>
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">{device.deviceName}</p>
          <p className="text-sm text-gray-600">ID: {device.deviceId}</p>
        </div>

        {/* Battery Level */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Battery</h3>
            <Battery className={`h-5 w-5 ${device.batteryLevel > 20 ? 'text-green-600' : 'text-red-600'}`} />
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">{device.batteryLevel}%</p>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full ${device.batteryLevel > 20 ? 'bg-green-600' : 'bg-red-600'}`}
              style={{ width: `${device.batteryLevel}%` }}
            ></div>
          </div>
        </div>

        {/* Signal Strength */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Signal</h3>
            <Signal className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">{device.signalStrength}%</p>
          <p className="text-sm text-gray-600">
            {device.signalStrength > 70 ? 'Excellent' : device.signalStrength > 40 ? 'Good' : 'Weak'}
          </p>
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
            onClick={fetchDevice}
            className="text-blue-600 hover:text-blue-700"
          >
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>

        {/* Volume Display */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-3xl font-bold text-gray-900">{device.currentVolume}%</span>
            <span className="text-sm text-gray-600">
              {device.currentVolume >= 90 ? 'Full' : device.currentVolume >= 70 ? 'High' : device.currentVolume >= 40 ? 'Medium' : 'Low'}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div 
              className={`h-4 rounded-full transition-all duration-300 ${getVolumeColor(device.currentVolume)}`}
              style={{ width: `${device.currentVolume}%` }}
            ></div>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={() => handleVolumeChange(-10)}
            disabled={device.currentVolume === 0}
            className="flex items-center space-x-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Minus className="h-5 w-5" />
            <span>-10%</span>
          </button>
          
          <button
            onClick={() => handleVolumeChange(-5)}
            disabled={device.currentVolume === 0}
            className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            -5%
          </button>
          
          <button
            onClick={() => handleVolumeChange(5)}
            disabled={device.currentVolume === 100}
            className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            +5%
          </button>
          
          <button
            onClick={() => handleVolumeChange(10)}
            disabled={device.currentVolume === 100}
            className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="h-5 w-5" />
            <span>+10%</span>
          </button>
        </div>
      </div>

      {/* Alerts */}
      {device.alerts && device.alerts.filter(alert => !alert.isResolved).length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Alerts</h3>
          <div className="space-y-3">
            {device.alerts.filter(alert => !alert.isResolved).map((alert) => (
              <div
                key={alert._id}
                className={`flex items-center justify-between p-4 border-l-4 rounded-lg ${getAlertColor(alert.severity)}`}
              >
                <div className="flex items-center space-x-3">
                  {getAlertIcon(alert.type)}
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

      {/* Volume History Chart */}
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
        Last synced: {new Date(device.lastSyncTime).toLocaleString()}
      </div>
    </div>
  )
}

export default MyDevice

