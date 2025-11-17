import { useState, useEffect } from 'react'
import axios from '../../utils/axios'
import { Search, Calendar, Download, FileText, FileSpreadsheet } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

const AdminAnalytics = () => {
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)),
    endDate: new Date(),
    wasteType: ''
  })
  const [showAlert, setShowAlert] = useState(false)
  const [chartData, setChartData] = useState({
    recyclingComposition: [],
    zoneInsights: []
  })


  const wasteTypes = ['All Types', 'regular', 'bulky', 'e-waste', 'hazardous', 'organic']

  useEffect(() => {
    fetchAnalyticsData()
  }, [filters])

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true)
      
      const params = new URLSearchParams()
      if (filters.startDate) params.append('startDate', filters.startDate.toISOString())
      if (filters.endDate) params.append('endDate', filters.endDate.toISOString())
      if (filters.wasteType) params.append('wasteType', filters.wasteType)

      // Fetch real data from API
      const [compositionResponse, zoneResponse] = await Promise.all([
        axios.get(`/analytics/recycling-composition?${params}`),
        axios.get(`/analytics/zone-insights?${params}`)
      ])

      setChartData({
        recyclingComposition: compositionResponse.data.data || [],
        zoneInsights: zoneResponse.data.data || []
      })
    } catch (error) {
      console.error('Error fetching analytics:', error)
      toast.error('Failed to fetch analytics data')
      // Set empty data on error
      setChartData({
        recyclingComposition: [],
        zoneInsights: []
      })
    } finally {
      setLoading(false)
    }
  }

  const handleApplyFilters = () => {
    fetchAnalyticsData()
    toast.success('Filters applied successfully')
  }

  const handleResetFilters = () => {
    setFilters({
      startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)),
      endDate: new Date(),
      wasteType: ''
    })
    toast.success('Filters reset')
  }

  const exportToPDF = async () => {
    try {
      toast.loading('Generating PDF report...', { id: 'pdf-export' })
      
      const params = new URLSearchParams()
      if (filters.startDate) params.append('startDate', filters.startDate.toISOString())
      if (filters.endDate) params.append('endDate', filters.endDate.toISOString())
      if (filters.wasteType) params.append('wasteType', filters.wasteType)

      const response = await axios.get(`/analytics/export-pdf?${params}`, {
        responseType: 'blob'
      })
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `analytics-report-${new Date().toISOString().split('T')[0]}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      
      setShowAlert(true)
      toast.success('Report successfully downloaded!', { id: 'pdf-export' })
    } catch (error) {
      console.error('PDF export error:', error)
      toast.error('Failed to generate PDF report', { id: 'pdf-export' })
    }
  }

  const exportToCSV = async () => {
    try {
      toast.loading('Generating CSV report...', { id: 'csv-export' })
      
      const params = new URLSearchParams()
      if (filters.startDate) params.append('startDate', filters.startDate.toISOString())
      if (filters.endDate) params.append('endDate', filters.endDate.toISOString())
      if (filters.wasteType) params.append('wasteType', filters.wasteType)

      const response = await axios.get(`/analytics/export-csv?${params}`, {
        responseType: 'blob'
      })
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `analytics-report-${new Date().toISOString().split('T')[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      
      setShowAlert(true)
      toast.success('Report successfully downloaded!', { id: 'csv-export' })
    } catch (error) {
      console.error('CSV export error:', error)
      toast.error('Failed to generate CSV report', { id: 'csv-export' })
    }
  }

  const closeAlert = () => {
    setShowAlert(false)
  }

  const formatDateRange = () => {
    const start = filters.startDate.toLocaleDateString('en-GB')
    const end = filters.endDate.toLocaleDateString('en-GB')
    return `${start} to ${end}`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Analytics & Reports</h1>
          
          {/* Search Bar */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filters */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              {/* Start Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <div className="relative">
                  <DatePicker
                    selected={filters.startDate}
                    onChange={(date) => setFilters(prev => ({ ...prev, startDate: date }))}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    dateFormat="dd/MM/yyyy"
                  />
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                </div>
              </div>

              {/* End Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <div className="relative">
                  <DatePicker
                    selected={filters.endDate}
                    onChange={(date) => setFilters(prev => ({ ...prev, endDate: date }))}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    dateFormat="dd/MM/yyyy"
                  />
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                </div>
              </div>


              {/* Waste Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Waste Type</label>
                <select
                  value={filters.wasteType}
                  onChange={(e) => setFilters(prev => ({ ...prev, wasteType: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {wasteTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Filter Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={handleApplyFilters}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                Apply Filters
              </button>
              <button
                onClick={handleResetFilters}
                className="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          </div>
        </div>

        {/* Alert Box */}
        {showAlert && (
          <div className="ml-6 bg-gray-100 border border-gray-300 rounded-lg p-4 min-w-[300px]">
            <h3 className="font-bold text-gray-900 mb-2">Alert</h3>
            <p className="text-gray-700 mb-3">Report Successfully Downloaded</p>
            <button
              onClick={closeAlert}
              className="bg-white text-gray-900 px-4 py-2 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
            >
              Ok
            </button>
          </div>
        )}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Recycling Composition Pie Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            Recycling Composition for {formatDateRange()}
          </h2>
          
          {/* Legend */}
          <div className="flex flex-wrap gap-4 mb-6">
            {chartData.recyclingComposition.map((item) => (
              <div key={item.name} className="flex items-center space-x-2">
                <div 
                  className="w-4 h-4 rounded-sm" 
                  style={{ backgroundColor: item.color }}
                ></div>
                <span className="text-sm text-gray-700">{item.name}</span>
              </div>
            ))}
          </div>

          {/* Pie Chart */}
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData.recyclingComposition}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {chartData.recyclingComposition.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value}%`, 'Percentage']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Composition & Zone Insights Bar Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            Composition & Zone Insights for {formatDateRange()}
          </h2>
          
          {/* Legend */}
          <div className="flex gap-6 mb-6">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-sm bg-blue-800"></div>
              <span className="text-sm text-gray-700">Organic Waste</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-sm bg-blue-500"></div>
              <span className="text-sm text-gray-700">Plastic Waste</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-sm bg-blue-300"></div>
              <span className="text-sm text-gray-700">Paper & Cardboard</span>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.zoneInsights} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="zone" />
                <YAxis domain={[0, 60]} />
                <Tooltip />
                <Bar dataKey="organic" fill="#1e40af" name="Organic Waste" />
                <Bar dataKey="plastic" fill="#3b82f6" name="Plastic Waste" />
                <Bar dataKey="paper" fill="#60a5fa" name="Paper & Cardboard" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Export Buttons */}
      <div className="flex justify-end space-x-4">
        <button
          onClick={exportToPDF}
          className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors flex items-center space-x-2"
        >
          <FileText className="h-5 w-5" />
          <span>Export PDF</span>
        </button>
        <button
          onClick={exportToCSV}
          className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors flex items-center space-x-2"
        >
          <FileSpreadsheet className="h-5 w-5" />
          <span>Export CSV</span>
        </button>
      </div>
    </div>
  )
}

export default AdminAnalytics