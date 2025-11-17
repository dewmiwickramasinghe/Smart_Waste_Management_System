import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Eye, EyeOff, Mail, Lock, User, Phone, MapPin, Check, AlertCircle } from 'lucide-react'

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    role: 'resident'
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [validation, setValidation] = useState({
    name: false,
    email: false,
    phone: false,
    'address.street': false,
    'address.city': false,
    'address.zipCode': false,
    password: false
  })
  
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    let processedValue = value
    
    // Format phone number (remove non-digits, limit to 10)
    if (name === 'phone') {
      const digits = value.replace(/\D/g, '').slice(0, 10)
      processedValue = digits
    }
    
    // Format zip code (remove non-digits, limit to 5)
    if (name === 'address.zipCode') {
      const digits = value.replace(/\D/g, '').slice(0, 5)
      processedValue = digits
    }
    
    // Update form data
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1]
      setFormData({
        ...formData,
        address: {
          ...formData.address,
          [addressField]: processedValue
        }
      })
    } else {
      setFormData({
        ...formData,
        [name]: processedValue
      })
    }

    // Update validation state
    setValidation(prev => ({
      ...prev,
      [name]: validateField(name, processedValue)
    }))
  }

  const validateField = (name, value) => {
    switch (name) {
      case 'name':
        return value.trim().length >= 2 && value.trim().length <= 50
      case 'email':
        return /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(value)
      case 'phone':
        return /^\d{10}$/.test(value.replace(/\D/g, ''))
      case 'address.street':
        return value.trim().length >= 5
      case 'address.city':
        return value.trim().length >= 2
      case 'address.zipCode':
        return /^\d{5}$/.test(value.replace(/\D/g, ''))
      case 'password':
        return value.length >= 8
      default:
        return value.trim().length > 0
    }
  }

  const getPasswordStrength = (password) => {
    let strength = 0
    if (password.length >= 8) strength += 25
    if (/[A-Z]/.test(password)) strength += 25
    if (/[0-9]/.test(password)) strength += 25
    if (/[^A-Za-z0-9]/.test(password)) strength += 25
    return strength
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (formData.password.length < 8) {
      alert('Password must be at least 8 characters')
      return
    }
    
    setLoading(true)

    const result = await register(formData)
    
    if (result.success) {
      // Check if verification is required
      if (result.data?.requiresVerification) {
        // Redirect to verification page
        navigate('/verify-email', { state: { email: formData.email } })
      } else {
        navigate('/')
      }
    }
    
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white py-8 px-6 shadow-lg rounded-lg">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">
              Create your account
            </h2>
          </div>
          
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Name Field */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Name *
              </label>
              <div className="relative">
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  {validation.name ? (
                    <Check className="h-5 w-5 text-green-500" />
                  ) : formData.name ? (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  ) : null}
                </div>
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <div className="relative">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  {validation.email ? (
                    <Check className="h-5 w-5 text-green-500" />
                  ) : formData.email ? (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  ) : null}
                </div>
              </div>
            </div>

            {/* Phone Field */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                Phone *
              </label>
              <div className="relative">
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                  placeholder="1234567890"
                  value={formData.phone}
                  onChange={handleChange}
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  {validation.phone ? (
                    <Check className="h-5 w-5 text-green-500" />
                  ) : formData.phone ? (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  ) : null}
                </div>
              </div>
            </div>

            {/* Address Line Field */}
            <div>
              <label htmlFor="address.street" className="block text-sm font-medium text-gray-700 mb-2">
                Address Line *
              </label>
              <div className="relative">
                <input
                  id="address.street"
                  name="address.street"
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                  placeholder="Enter your address"
                  value={formData.address.street}
                  onChange={handleChange}
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  {validation['address.street'] ? (
                    <Check className="h-5 w-5 text-green-500" />
                  ) : formData.address.street ? (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  ) : null}
                </div>
              </div>
            </div>

            {/* City Field */}
            <div>
              <label htmlFor="address.city" className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <div className="relative">
                <input
                  id="address.city"
                  name="address.city"
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                  placeholder="Enter your city"
                  value={formData.address.city}
                  onChange={handleChange}
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  {validation['address.city'] ? (
                    <Check className="h-5 w-5 text-green-500" />
                  ) : formData.address.city ? (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  ) : null}
                </div>
              </div>
            </div>


            {/* Postal Code Field */}
            <div>
              <label htmlFor="address.zipCode" className="block text-sm font-medium text-gray-700 mb-2">
                Postal Code *
              </label>
              <div className="relative">
                <input
                  id="address.zipCode"
                  name="address.zipCode"
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                  placeholder="12345"
                  value={formData.address.zipCode}
                  onChange={handleChange}
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  {validation['address.zipCode'] ? (
                    <Check className="h-5 w-5 text-green-500" />
                  ) : formData.address.zipCode ? (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  ) : null}
                </div>
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password *
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              <div className="mt-2">
                <div className="text-xs text-gray-500 mb-1">8+ characters</div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      getPasswordStrength(formData.password) < 25 ? 'bg-red-500' :
                      getPasswordStrength(formData.password) < 50 ? 'bg-orange-500' :
                      getPasswordStrength(formData.password) < 75 ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`}
                    style={{ width: `${getPasswordStrength(formData.password)}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Hidden fields for backend */}
            <input type="hidden" name="address.state" value="" />
            <input type="hidden" name="role" value="resident" />

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-4">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating...
                  </div>
                ) : (
                  'Create Account'
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register
