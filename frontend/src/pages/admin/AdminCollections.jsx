import { useState, useEffect } from 'react'
import axios from '../../utils/axios'
import toast from 'react-hot-toast'
import { Clock, CheckCircle, AlertCircle, XCircle, User, MapPin, Calendar } from 'lucide-react'

const AdminCollections = () => {
  const [collections, setCollections] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({
    status: 'all',
    wasteType: 'all',
    dateFrom: '',
    dateTo: ''
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  })

  useEffect(() => {
    fetchCollections()
  }, [filter, pagination.page])

  const fetchCollections = async () => {
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...filter
      })

      const response = await axios.get(`/collections?${params}`)
      setCollections(response.data.data || [])
      setPagination(prev => ({
        ...prev,
        total: response.data.total || 0,
        pages: response.data.pages || 0
      }))
    } catch (error) {
      console.error('Error fetching collections:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-100'
      case 'confirmed':
        return 'text-blue-600 bg-blue-100'
      case 'in-progress':
        return 'text-purple-600 bg-purple-100'
      case 'completed':
        return 'text-green-600 bg-green-100'
      case 'cancelled':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />
      case 'confirmed':
        return <CheckCircle className="h-4 w-4" />
      case 'in-progress':
        return <Clock className="h-4 w-4" />
      case 'completed':
        return <CheckCircle className="h-4 w-4" />
      case 'cancelled':
        return <XCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const handleFilterChange = (key, value) => {
    setFilter(prev => ({
      ...prev,
      [key]: value
    }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const acceptRequest = async (collectionId) => {
    if (!window.confirm('Are you sure you want to accept this collection request?')) {
      return
    }

    try {
      await axios.put(`/collections/${collectionId}/accept`)
      toast.success('Collection request accepted successfully')
      fetchCollections() // Refresh the list
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to accept request'
      toast.error(message)
      console.error('Error accepting request:', error)
    }
  }

  const declineRequest = async (collectionId) => {
    const reason = prompt('Enter reason for declining (optional):')
    
    if (reason === null) return // User clicked cancel

    if (!window.confirm('Are you sure you want to decline this collection request?')) {
      return
    }

    try {
      await axios.put(`/collections/${collectionId}/decline`, { reason })
      toast.success('Collection request declined successfully')
      fetchCollections() // Refresh the list
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to decline request'
      toast.error(message)
      console.error('Error declining request:', error)
    }
  }

  const assignDriver = async (collectionId) => {
    const driverName = prompt('Enter driver name:')
    const vehicleNumber = prompt('Enter vehicle number:')
    
    if (!driverName || !vehicleNumber) return

    try {
      await axios.put(`/collections/${collectionId}/assign`, {
        assignedDriver: driverName, // In real app, this would be a driver ID
        assignedVehicle: vehicleNumber,
        actualDate: new Date(),
        actualTimeSlot: 'morning'
      })
      toast.success('Driver assigned successfully')
      fetchCollections() // Refresh the list
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to assign driver'
      toast.error(message)
      console.error('Error assigning driver:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">All Collection Requests</h1>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filter.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Waste Type</label>
            <select
              value={filter.wasteType}
              onChange={(e) => handleFilterChange('wasteType', e.target.value)}
              className="input-field"
            >
              <option value="all">All Types</option>
              <option value="regular">Regular</option>
              <option value="bulky">Bulky</option>
              <option value="e-waste">E-Waste</option>
              <option value="hazardous">Hazardous</option>
              <option value="organic">Organic</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date From</label>
            <input
              type="date"
              value={filter.dateFrom}
              onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date To</label>
            <input
              type="date"
              value={filter.dateTo}
              onChange={(e) => handleFilterChange('dateTo', e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Collections List */}
      {collections.length > 0 ? (
        <div className="space-y-4">
          {collections.map((collection) => (
            <div key={collection._id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className={`p-2 rounded-full ${getStatusColor(collection.status)}`}>
                      {getStatusIcon(collection.status)}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 capitalize">
                        {collection.wasteType} Waste Collection
                      </h3>
                      <p className="text-sm text-gray-600">
                        Request #{collection._id.slice(-8)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{collection.userId?.name || 'Unknown User'}</p>
                        <p className="text-xs text-gray-500">{collection.userId?.email || 'No email'}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-600">{collection.userId?.address?.city || 'Unknown location'}</p>
                        <p className="text-xs text-gray-500">{collection.userId?.address?.street || ''}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-600">
                          {new Date(collection.preferredDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">{collection.preferredTimeSlot}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Quantity</p>
                      <p className="font-medium text-gray-900">
                        {collection.quantity} {collection.unit}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Fee</p>
                      <p className="font-medium text-gray-900">${collection.collectionFee}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Priority</p>
                      <p className="font-medium text-gray-900 capitalize">{collection.priority}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Payment Status</p>
                      <p className="font-medium text-gray-900 capitalize">{collection.paymentStatus}</p>
                    </div>
                  </div>

                  {collection.notes && (
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Notes:</span> {collection.notes}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(collection.status)}`}>
                        {collection.status}
                      </span>
                      <span className="text-sm text-gray-600">
                        Created: {new Date(collection.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {collection.status === 'pending' && (
                        <>
                          <button
                            onClick={() => acceptRequest(collection._id)}
                            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors text-sm font-medium"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => declineRequest(collection._id)}
                            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors text-sm font-medium"
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {collection.status === 'confirmed' && (
                        <button
                          onClick={() => assignDriver(collection._id)}
                          className="btn-primary text-sm"
                        >
                          Assign Driver
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} results
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="btn-secondary disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.pages}
                className="btn-secondary disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="card text-center py-12">
          <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No collections found</h3>
          <p className="mt-1 text-sm text-gray-500">
            No collection requests match the current filters.
          </p>
        </div>
      )}
    </div>
  )
}

export default AdminCollections
