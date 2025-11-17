import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'
import axios from '../utils/axios'
import { 
  Package, 
  Calendar, 
  CreditCard, 
  QrCode, 
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react'

const Dashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    pendingCollections: 0,
    upcomingCollections: 0,
    unpaidBills: 0,
    totalCollections: 0
  })
  const [recentCollections, setRecentCollections] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [collectionsResponse, billsResponse] = await Promise.all([
        axios.get('/collections/my-requests'),
        axios.get('/bills/my-bills')
      ])

      const collections = collectionsResponse.data.data || []
      const bills = billsResponse.data.data || []

      setStats({
        pendingCollections: collections.filter(c => c.status === 'pending').length,
        upcomingCollections: collections.filter(c => 
          ['pending', 'confirmed'].includes(c.status) && 
          new Date(c.preferredDate) > new Date()
        ).length,
        unpaidBills: bills.filter(b => b.status === 'pending').length,
        totalCollections: collections.length
      })

      setRecentCollections(collections.slice(0, 5))
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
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
      case 'completed':
        return <CheckCircle className="h-4 w-4" />
      case 'cancelled':
        return <AlertCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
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
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-primary-100">
          Manage your waste collection requests and payments from your dashboard.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Collections</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pendingCollections}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Calendar className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Upcoming Collections</p>
              <p className="text-2xl font-bold text-gray-900">{stats.upcomingCollections}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <CreditCard className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Unpaid Bills</p>
              <p className="text-2xl font-bold text-gray-900">{stats.unpaidBills}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Collections</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalCollections}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/schedule" className="card hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="p-3 bg-primary-100 rounded-lg">
              <Calendar className="h-6 w-6 text-primary-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Schedule Collection</h3>
              <p className="text-sm text-gray-600">Request a new waste collection</p>
            </div>
          </div>
        </Link>

        <Link to="/bills" className="card hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="p-3 bg-secondary-100 rounded-lg">
              <CreditCard className="h-6 w-6 text-secondary-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">View Bills</h3>
              <p className="text-sm text-gray-600">Check and pay your bills</p>
            </div>
          </div>
        </Link>

        <Link to="/qr-tag" className="card hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="p-3 bg-accent-100 rounded-lg">
              <QrCode className="h-6 w-6 text-accent-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">QR Tag</h3>
              <p className="text-sm text-gray-600">Download your bin QR tag</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Collections */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900">Recent Collection Requests</h2>
        </div>
        
        {recentCollections.length > 0 ? (
          <div className="space-y-4">
            {recentCollections.map((collection) => (
              <div key={collection._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-full ${getStatusColor(collection.status)}`}>
                    {getStatusIcon(collection.status)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 capitalize">
                      {collection.wasteType} Waste
                    </p>
                    <p className="text-sm text-gray-600">
                      {collection.quantity} {collection.unit} • {new Date(collection.preferredDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(collection.status)}`}>
                    {collection.status}
                  </span>
                  <p className="text-sm text-gray-600 mt-1">
                    ${collection.collectionFee}
                  </p>
                </div>
              </div>
            ))}
            <div className="text-center pt-4">
              <Link to="/collections" className="btn-primary">
                View All Collections
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <Package className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No collections yet</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by scheduling your first collection.</p>
            <div className="mt-6">
              <Link to="/schedule" className="btn-primary">
                Schedule Collection
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
