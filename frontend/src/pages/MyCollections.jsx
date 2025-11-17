import { useState, useEffect } from 'react'
import axios from '../utils/axios'
import toast from 'react-hot-toast'
import { Clock, CheckCircle, AlertCircle, XCircle, Calendar, Package } from 'lucide-react'

const MyCollections = () => {
  const [collections, setCollections] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchCollections()
  }, [])

  const fetchCollections = async () => {
    try {
      const response = await axios.get('/collections/my-requests')
      setCollections(response.data.data || [])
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

  const filteredCollections = filter === 'all' 
    ? collections 
    : collections.filter(c => c.status === filter)

  const cancelCollection = async (collectionId) => {
    if (!window.confirm('Are you sure you want to cancel and delete this collection request? This action cannot be undone.')) {
      return
    }

    try {
      await axios.delete(`/collections/${collectionId}`)
      toast.success('Collection request deleted successfully')
      fetchCollections() // Refresh the list
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete collection request'
      toast.error(message)
      console.error('Error deleting collection:', error)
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
        <h1 className="text-2xl font-bold text-gray-900">My Collection Requests</h1>
        <div className="flex space-x-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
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
      </div>

      {filteredCollections.length > 0 ? (
        <div className="space-y-4">
          {filteredCollections.map((collection) => (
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
                      <Package className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {collection.quantity} {collection.unit}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {new Date(collection.preferredDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <span className="capitalize">{collection.preferredTimeSlot}</span> slot
                    </div>
                  </div>

                  {collection.notes && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Notes:</span> {collection.notes}
                      </p>
                    </div>
                  )}

                  {collection.assignedDriver && (
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <span className="font-medium">Assigned Driver:</span> {collection.assignedDriver.name}
                      </p>
                      {collection.assignedVehicle && (
                        <p className="text-sm text-blue-800">
                          <span className="font-medium">Vehicle:</span> {collection.assignedVehicle}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(collection.status)}`}>
                        {collection.status}
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        Fee: ${collection.collectionFee}
                      </span>
                    </div>

                    {collection.status === 'pending' && (
                      <button
                        onClick={() => cancelCollection(collection._id)}
                        className="btn-danger text-sm"
                      >
                        Cancel Request
                      </button>
                    )}
                    {collection.status === 'confirmed' && (
                      <span className="text-sm text-green-600 font-medium">
                        ✓ Accepted by Authority
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <Package className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No collections found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {filter === 'all' 
              ? "You haven't scheduled any waste collections yet."
              : `No collections found with status "${filter}".`
            }
          </p>
          {filter === 'all' && (
            <div className="mt-6">
              <a href="/schedule" className="btn-primary">
                Schedule Your First Collection
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default MyCollections
