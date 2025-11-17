import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from '../utils/axios'
import toast from 'react-hot-toast'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

const ScheduleCollection = () => {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    wasteType: 'regular',
    quantity: 1,
    unit: 'bags',
    preferredDate: null,
    preferredTimeSlot: 'morning',
    notes: ''
  })
  const [loading, setLoading] = useState(false)
  const [binTag, setBinTag] = useState(null)

  useEffect(() => {
    fetchBinTag()
  }, [])

  const fetchBinTag = async () => {
    try {
      const response = await axios.get('/auth/me')
      if (response.data.data.binTag) {
        setBinTag(response.data.data.binTag)
      }
    } catch (error) {
      console.error('Error fetching bin tag:', error)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleDateChange = (date) => {
    setFormData({
      ...formData,
      preferredDate: date
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.preferredDate) {
      toast.error('Please select a preferred date')
      return
    }

    if (formData.preferredDate <= new Date()) {
      toast.error('Please select a future date')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post('/collections', formData)
      toast.success('Collection request submitted successfully!')
      
      // Reset form
      setFormData({
        wasteType: 'regular',
        quantity: 1,
        unit: 'bags',
        preferredDate: null,
        preferredTimeSlot: 'morning',
        notes: ''
      })
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit collection request'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const wasteTypeOptions = [
    { value: 'regular', label: 'Regular Waste', description: 'General household waste' },
    { value: 'bulky', label: 'Bulky Items', description: 'Large items like furniture, mattresses' },
    { value: 'e-waste', label: 'E-Waste', description: 'Electronics and electrical items' },
    { value: 'hazardous', label: 'Hazardous Waste', description: 'Chemicals, batteries, paint' },
    { value: 'organic', label: 'Organic Waste', description: 'Food scraps, garden waste' }
  ]

  const timeSlotOptions = [
    { value: 'morning', label: 'Morning (8:00 AM - 12:00 PM)' },
    { value: 'afternoon', label: 'Afternoon (12:00 PM - 4:00 PM)' },
    { value: 'evening', label: 'Evening (4:00 PM - 8:00 PM)' }
  ]

  const unitOptions = [
    { value: 'bags', label: 'Bags' },
    { value: 'kg', label: 'Kilograms' },
    { value: 'liters', label: 'Liters' },
    { value: 'pieces', label: 'Pieces' }
  ]

  if (!binTag) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center">
          <div className="text-red-600 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Bin Tag Found</h2>
          <p className="text-gray-600 mb-4">
            You need a bin tag to schedule waste collections. Please contact support to get your bin tag.
          </p>
          <button className="btn-primary">
            Contact Support
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <div className="card-header">
          <h1 className="text-2xl font-bold text-gray-900">Schedule Waste Collection</h1>
          <p className="text-gray-600">
            Request a waste collection pickup for your bin.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Bin Tag Info */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">Your Bin Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-700">Tag Code:</span>
                <p className="font-medium text-blue-900">{binTag.tagCode}</p>
              </div>
              <div>
                <span className="text-blue-700">Location:</span>
                <p className="font-medium text-blue-900">{binTag.location}</p>
              </div>
            </div>
          </div>

          {/* Waste Type */}
          <div>
            <label htmlFor="wasteType" className="block text-sm font-medium text-gray-700 mb-2">
              Waste Type
            </label>
            <select
              id="wasteType"
              name="wasteType"
              value={formData.wasteType}
              onChange={handleChange}
              className="input-field"
              required
            >
              {wasteTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} - {option.description}
                </option>
              ))}
            </select>
          </div>

          {/* Quantity and Unit */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
                Quantity
              </label>
              <input
                id="quantity"
                name="quantity"
                type="number"
                min="1"
                max="100"
                value={formData.quantity}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>
            <div>
              <label htmlFor="unit" className="block text-sm font-medium text-gray-700 mb-2">
                Unit
              </label>
              <select
                id="unit"
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="input-field"
                required
              >
                {unitOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Preferred Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Preferred Date
            </label>
            <DatePicker
              selected={formData.preferredDate}
              onChange={handleDateChange}
              minDate={new Date()}
              maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)} // 30 days from now
              className="input-field w-full"
              placeholderText="Select preferred date"
              dateFormat="MMM dd, yyyy"
              required
            />
          </div>

          {/* Time Slot */}
          <div>
            <label htmlFor="preferredTimeSlot" className="block text-sm font-medium text-gray-700 mb-2">
              Preferred Time Slot
            </label>
            <select
              id="preferredTimeSlot"
              name="preferredTimeSlot"
              value={formData.preferredTimeSlot}
              onChange={handleChange}
              className="input-field"
              required
            >
              {timeSlotOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              rows="3"
              value={formData.notes}
              onChange={handleChange}
              className="input-field"
              placeholder="Any special instructions or notes..."
            />
          </div>

          {/* Fee Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Collection Fee Estimate</h3>
            <div className="text-sm text-gray-600">
              <p>Waste Type: {wasteTypeOptions.find(w => w.value === formData.wasteType)?.label}</p>
              <p>Quantity: {formData.quantity} {formData.unit}</p>
              <p className="font-medium text-gray-900 mt-2">
                Estimated Fee: ${calculateEstimatedFee(formData.wasteType, formData.quantity)}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex justify-center py-3 disabled:opacity-50"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              'Schedule Collection'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

// Helper function to calculate estimated fee
const calculateEstimatedFee = (wasteType, quantity) => {
  const feeRates = {
    'regular': 5,
    'bulky': 15,
    'e-waste': 10,
    'hazardous': 25,
    'organic': 3
  }
  return (feeRates[wasteType] || 5) * quantity
}

export default ScheduleCollection
