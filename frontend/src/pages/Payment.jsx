import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from '../utils/axios'
import toast from 'react-hot-toast'
import { CreditCard, Lock } from 'lucide-react'

const Payment = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [bill, setBill] = useState(null)
  
  // Card details state
  const [cardDetails, setCardDetails] = useState({
    nameOnCard: '',
    cardNumber: '',
    expiry: '',
    cvc: '',
    billingCity: ''
  })
  
  // Payment details state
  const [paymentDetails, setPaymentDetails] = useState({
    amount: '',
    payerName: ''
  })
  
  const [saveCard, setSaveCard] = useState(true)
  const [agreeTerms, setAgreeTerms] = useState(true)

  useEffect(() => {
    fetchBill()
  }, [id])

  const fetchBill = async () => {
    try {
      const response = await axios.get(`/bills/${id}`)
      setBill(response.data.data)
      
      // Set default values
      setPaymentDetails(prev => ({
        ...prev,
        amount: response.data.data.totalAmount.toString(),
        payerName: response.data.data.userId.name
      }))
    } catch (error) {
      toast.error('Failed to load bill details')
      navigate('/bills')
    }
  }

  const handleCardInputChange = (field, value) => {
    let processedValue = value
    
    // Format card number with spaces
    if (field === 'cardNumber') {
      processedValue = value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19)
    }
    
    // Format expiry date
    if (field === 'expiry') {
      processedValue = value.replace(/\D/g, '').replace(/(.{2})/, '$1/').slice(0, 5)
    }
    
    // Format CVC (3 digits only)
    if (field === 'cvc') {
      processedValue = value.replace(/\D/g, '').slice(0, 3)
    }
    
    setCardDetails(prev => ({
      ...prev,
      [field]: processedValue
    }))
  }

  const handlePaymentInputChange = (field, value) => {
    let processedValue = value
    
    // Format amount (numbers only)
    if (field === 'amount') {
      processedValue = value.replace(/\D/g, '')
    }
    
    setPaymentDetails(prev => ({
      ...prev,
      [field]: processedValue
    }))
  }

  const isFormValid = () => {
    return (
      cardDetails.nameOnCard &&
      cardDetails.cardNumber.replace(/\s/g, '').length === 16 &&
      cardDetails.expiry.length === 5 &&
      cardDetails.cvc.length === 3 &&
      cardDetails.billingCity &&
      paymentDetails.payerName &&
      agreeTerms
    )
  }

  const detectCardBrand = (cardNumber) => {
    const cleanNumber = cardNumber.replace(/\s/g, '')
    if (cleanNumber.startsWith('4')) return 'Visa'
    if (cleanNumber.startsWith('5') || cleanNumber.startsWith('2')) return 'Mastercard'
    if (cleanNumber.startsWith('3')) return 'American Express'
    return 'Unknown'
  }

  const handlePayment = async (e) => {
    e.preventDefault()
    
    if (!isFormValid()) {
      toast.error('Please fill in all required fields')
      return
    }

    setLoading(true)
    
    try {
      // Create payment record in database
      const paymentData = {
        billId: id,
        amount: parseFloat(paymentDetails.amount),
        method: 'card',
        status: 'completed',
        paymentDetails: {
          cardLast4: cardDetails.cardNumber.replace(/\s/g, '').slice(-4),
          cardBrand: detectCardBrand(cardDetails.cardNumber)
        },
        notes: `Payment for bill ${bill.billNumber}`
      }
      
      // Create payment record
      const paymentResponse = await axios.post('/bills/payment', paymentData)
      
      // Update bill status to paid
      await axios.put(`/bills/${id}/mark-paid`, {
        paymentId: paymentResponse.data.data._id
      })
      
      toast.success('Payment successful!')
      navigate('/payment-history')
      
    } catch (error) {
      const message = error.response?.data?.message || 'Payment failed. Please try again.'
      toast.error(message)
      console.error('Payment error:', error)
      console.error('Error response:', error.response?.data)
    } finally {
      setLoading(false)
    }
  }

  if (!bill) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Add Card Details Section */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Add Card Details</h2>
          
          {/* Card Type Selection */}
          <div className="flex space-x-4 mb-6">
            <button
              type="button"
              className="border-2 border-gray-300 rounded-lg p-3 hover:border-blue-500 focus:border-blue-500 focus:outline-none"
            >
              <div className="flex items-center space-x-2">
                <div className="w-8 h-5 bg-blue-600 rounded flex items-center justify-center">
                  <span className="text-white text-xs font-bold">VISA</span>
                </div>
              </div>
            </button>
            
            <button
              type="button"
              className="border-2 border-gray-300 rounded-lg p-3 hover:border-red-500 focus:border-red-500 focus:outline-none"
            >
              <div className="flex items-center space-x-2">
                <div className="w-8 h-5 bg-red-500 rounded flex items-center justify-center">
                  <span className="text-white text-xs font-bold">MC</span>
                </div>
              </div>
            </button>
          </div>
          
          {/* Card Details Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Name on Card</label>
              <input
                type="text"
                value={cardDetails.nameOnCard}
                onChange={(e) => handleCardInputChange('nameOnCard', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter full name"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
              <input
                type="text"
                value={cardDetails.cardNumber}
                onChange={(e) => handleCardInputChange('cardNumber', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="#### #### #### ####"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Expiry (MM/YY)</label>
              <input
                type="text"
                value={cardDetails.expiry}
                onChange={(e) => handleCardInputChange('expiry', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="MM/YY"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">CVC</label>
              <input
                type="text"
                value={cardDetails.cvc}
                onChange={(e) => handleCardInputChange('cvc', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="123"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Billing City</label>
              <input
                type="text"
                value={cardDetails.billingCity}
                onChange={(e) => handleCardInputChange('billingCity', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter city"
              />
            </div>
          </div>
          
          {/* Save Card Checkbox */}
          <div className="mt-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={saveCard}
                onChange={(e) => setSaveCard(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Save card for next time</span>
            </label>
            <p className="text-xs text-gray-500 mt-1">PCI-DSS: Card number not stored</p>
          </div>
        </div>
        
        {/* Pay Waste Fee Section */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Pay Waste Fee</h2>
          
          {/* Summary Bar */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">Amount Due</p>
                <p className="text-lg font-bold text-gray-900">LKR {bill.totalAmount.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Period</p>
                <p className="text-lg font-bold text-gray-900">Monthly</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Remaining Balance</p>
                <p className="text-lg font-bold text-gray-900">LKR 0</p>
              </div>
            </div>
          </div>
          
          {/* Payment Details Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Enter Amount (Optional)</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-gray-500">LKR</span>
                <input
                  type="text"
                  value={paymentDetails.amount}
                  onChange={(e) => handlePaymentInputChange('amount', e.target.value)}
                  className="w-full pl-12 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payer Name</label>
              <input
                type="text"
                value={paymentDetails.payerName}
                onChange={(e) => handlePaymentInputChange('payerName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter payer name"
              />
            </div>
          </div>
          
          {/* Terms Checkbox */}
          <div className="mt-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">I agree to the terms and conditions</span>
            </label>
          </div>
          
          {/* Payment Button and Actions */}
          <div className="mt-8 flex items-center justify-between">
            <button
              onClick={handlePayment}
              disabled={!isFormValid() || loading}
              className={`px-8 py-3 rounded-lg font-medium transition-colors ${
                isFormValid() && !loading
                  ? 'bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Processing...
                </div>
              ) : (
                `Pay LKR ${bill.totalAmount.toLocaleString()}`
              )}
            </button>
            
            <div className="flex space-x-4">
              <button
                onClick={() => navigate('/bills')}
                className="text-gray-600 hover:text-gray-800 text-sm"
              >
                Cancel
              </button>
              <button className="text-gray-600 hover:text-gray-800 text-sm">
                Payment FAQs
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Payment
