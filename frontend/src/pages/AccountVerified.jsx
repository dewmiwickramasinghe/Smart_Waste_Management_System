import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { CheckCircle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const AccountVerified = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user: authUser } = useAuth()
  const user = location.state?.user || authUser || null
  const tagId = user?.tagId || 'TAG123-45'

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Background decorative dots */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-2 h-2 bg-green-200 rounded-full opacity-30"></div>
        <div className="absolute top-40 right-20 w-3 h-3 bg-green-200 rounded-full opacity-20"></div>
        <div className="absolute bottom-32 left-32 w-2 h-2 bg-green-200 rounded-full opacity-25"></div>
        <div className="absolute bottom-20 right-16 w-2 h-2 bg-green-200 rounded-full opacity-30"></div>
        <div className="absolute top-60 left-1/4 w-2 h-2 bg-green-200 rounded-full opacity-20"></div>
        <div className="absolute top-80 right-1/3 w-3 h-3 bg-green-200 rounded-full opacity-25"></div>
        <div className="absolute bottom-60 left-1/2 w-2 h-2 bg-green-200 rounded-full opacity-30"></div>
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10">
        {/* Success Header */}
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Account verified
          </h1>
          <p className="text-sm text-gray-600">
            Tag {tagId} linked
          </p>
        </div>

        {/* Tag Status Card */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="space-y-4">
            {/* Legend */}
            <div className="flex justify-center space-x-6 text-xs">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-gray-700">Linked</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                <span className="text-gray-700">Pending</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-gray-300 rounded-full mr-2"></div>
                <span className="text-gray-700">Inactive</span>
              </div>
            </div>

            {/* Pie Chart */}
            <div className="flex justify-center">
              <div className="relative w-32 h-32">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                  {/* Linked - Green (75%) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="20"
                    strokeDasharray={`${75 * 2.51} 251.2`}
                    className="animate-pulse"
                  />
                  {/* Pending - Blue (20%) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="20"
                    strokeDasharray={`${20 * 2.51} 251.2`}
                    strokeDashoffset={`-${75 * 2.51}`}
                  />
                  {/* Inactive - Gray (5%) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#D1D5DB"
                    strokeWidth="20"
                    strokeDasharray={`${5 * 2.51} 251.2`}
                    strokeDashoffset={`-${95 * 2.51}`}
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => navigate('/bind-device', { state: { fromSignup: true } })}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3 px-4 rounded-md hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all shadow-md font-medium"
          >
            📱 Bind Your Smart Bin Device
          </button>
          
          <button
            onClick={() => navigate('/')}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors font-medium"
          >
            Go to dashboard
          </button>
          
          <button
            onClick={() => navigate('/schedule')}
            className="w-full bg-white text-gray-700 py-3 px-4 rounded-md border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors font-medium"
          >
            Schedule pickup
          </button>
          
          <button
            onClick={() => navigate('/bills')}
            className="w-full bg-white text-gray-700 py-3 px-4 rounded-md border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors font-medium"
          >
            View invoices/paybacks
          </button>
        </div>

        {/* Footer Text */}
        <div className="text-center">
          <button
            onClick={() => navigate('/my-bin')}
            className="text-xs text-gray-500 hover:text-gray-700 underline"
          >
            View your smart bin QR code and manage waste levels
          </button>
        </div>
      </div>
    </div>
  )
}

export default AccountVerified
