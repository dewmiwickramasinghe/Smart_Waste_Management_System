import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import axios from '../utils/axios'
import toast from 'react-hot-toast'

const VerifyEmail = () => {
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [countdown, setCountdown] = useState(30)
  const [attemptsLeft, setAttemptsLeft] = useState(3)
  
  const { setAuthData } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  
  const email = location.state?.email || ''
  const inputRefs = useRef([])

  useEffect(() => {
    if (!email) {
      navigate('/register')
    }
  }, [email, navigate])

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const handleInputChange = (index, value) => {
    if (value.length > 1) return // Only allow single digit
    
    const newCode = [...code]
    newCode[index] = value
    setCode(newCode)
    
    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      // Move to previous input if current is empty
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const newCode = Array(6).fill('').map((_, index) => pastedData[index] || '')
    setCode(newCode)
    
    // Focus the last filled input
    const lastFilledIndex = Math.min(pastedData.length - 1, 5)
    inputRefs.current[lastFilledIndex]?.focus()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const verificationCode = code.join('')
    if (verificationCode.length !== 6) {
      toast.error('Please enter a 6-digit code')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post('/auth/verify-email', {
        email,
        verificationCode
      })

      if (response.data.success) {
        toast.success('Email verified successfully!')
        
        // Store the token and user in AuthContext
        const { token, data } = response.data
        setAuthData(token, data.user)
        
        // Check if user needs to bind device
        if (data.requiresDeviceBinding) {
          // Redirect to bind device page
          navigate('/bind-device', { state: { fromSignup: true } })
        } else {
          // Navigate to account verified page if device already bound
          navigate('/account-verified', { state: { user: data.user } })
        }
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Verification failed'
      toast.error(message)
      
      // Decrease attempts left
      setAttemptsLeft(prev => Math.max(0, prev - 1))
      
      // Clear the code on failed attempt
      setCode(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (countdown > 0) return
    
    setResending(true)

    try {
      const response = await axios.post('/auth/resend-verification', { email })
      
      if (response.data.success) {
        toast.success('Verification code sent!')
        setCountdown(30) // 30 seconds cooldown
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resend code'
      toast.error(message)
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Verify your account
          </h1>
          <p className="text-sm text-gray-600">
            We sent a 6-digit code to your email/phone
          </p>
        </div>

        {/* Code Input Fields */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-center space-x-2 mb-4">
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength="1"
                value={digit}
                onChange={(e) => handleInputChange(index, e.target.value.replace(/\D/g, ''))}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className="w-12 h-12 text-center text-xl font-semibold border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoComplete="off"
              />
            ))}
          </div>

          {/* Status Text */}
          <div className="text-center text-sm text-gray-600 mb-6">
            Resend in {Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')} - Attempts left: {attemptsLeft}
          </div>

          {/* Verify Button */}
          <button
            type="submit"
            disabled={loading || code.join('').length !== 6 || attemptsLeft === 0}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Verifying...
              </div>
            ) : (
              'Verify'
            )}
          </button>

          {/* Resend Button */}
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || countdown > 0}
            className="w-full bg-white text-gray-700 py-3 px-4 rounded-md border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {resending ? 'Sending...' : 'Resend'}
          </button>

          {/* Change email/phone link */}
          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="text-sm text-gray-600 hover:text-gray-900 underline"
            >
              Change email/phone
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default VerifyEmail
