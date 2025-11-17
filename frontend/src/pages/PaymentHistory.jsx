import { useState, useEffect } from 'react'
import axios from '../utils/axios'
import { CheckCircle, Clock, XCircle, CreditCard, Calendar, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'

const PaymentHistory = () => {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    try {
      const response = await axios.get('/bills/payment-history')
      setPayments(response.data.data || [])
    } catch (error) {
      console.error('Error fetching payments:', error)
    } finally {
      setLoading(false)
    }
  }

  const downloadReceipt = async (payment) => {
    try {
      toast.loading('Generating receipt...', { id: 'receipt' })
      
      // Create PDF
      const doc = new jsPDF()
      
      // Header
      doc.setFillColor(37, 99, 235) // Blue color
      doc.rect(0, 0, 210, 40, 'F')
      
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(24)
      doc.text('PAYMENT RECEIPT', 105, 20, { align: 'center' })
      
      doc.setFontSize(12)
      doc.text('Smart Waste Management System', 105, 30, { align: 'center' })
      
      // Reset text color
      doc.setTextColor(0, 0, 0)
      
      // Receipt details
      doc.setFontSize(10)
      doc.text(`Receipt Number: ${payment.receipt.receiptNumber}`, 20, 55)
      doc.text(`Transaction ID: ${payment.transactionId}`, 20, 62)
      doc.text(`Date: ${new Date(payment.createdAt).toLocaleDateString()}`, 20, 69)
      doc.text(`Time: ${new Date(payment.createdAt).toLocaleTimeString()}`, 20, 76)
      
      // Divider
      doc.setDrawColor(200, 200, 200)
      doc.line(20, 85, 190, 85)
      
      // Payment Information
      doc.setFontSize(14)
      doc.setFont(undefined, 'bold')
      doc.text('Payment Information', 20, 95)
      
      doc.setFontSize(11)
      doc.setFont(undefined, 'normal')
      doc.text(`Amount Paid:`, 20, 105)
      doc.setFont(undefined, 'bold')
      doc.text(`LKR ${payment.amount.toFixed(2)}`, 100, 105)
      
      doc.setFont(undefined, 'normal')
      doc.text(`Payment Method:`, 20, 113)
      doc.text(`${payment.method.toUpperCase()}`, 100, 113)
      
      doc.text(`Payment Status:`, 20, 121)
      doc.setTextColor(34, 197, 94) // Green color
      doc.text(`${payment.status.toUpperCase()}`, 100, 121)
      doc.setTextColor(0, 0, 0)
      
      if (payment.paymentDetails?.cardLast4) {
        doc.text(`Card Number:`, 20, 129)
        doc.text(`**** **** **** ${payment.paymentDetails.cardLast4}`, 100, 129)
      }
      
      if (payment.paymentDetails?.cardBrand) {
        doc.text(`Card Brand:`, 20, 137)
        doc.text(`${payment.paymentDetails.cardBrand}`, 100, 137)
      }
      
      // Divider
      doc.line(20, 147, 190, 147)
      
      // Bill Information
      if (payment.billId) {
        doc.setFontSize(14)
        doc.setFont(undefined, 'bold')
        doc.text('Bill Information', 20, 157)
        
        doc.setFontSize(11)
        doc.setFont(undefined, 'normal')
        doc.text(`Bill Number:`, 20, 167)
        doc.text(`${payment.billId.billNumber}`, 100, 167)
        
        if (payment.billId.description) {
          doc.text(`Description:`, 20, 175)
          const description = payment.billId.description.substring(0, 50)
          doc.text(description, 100, 175)
        }
      }
      
      // Notes
      if (payment.notes) {
        doc.line(20, 187, 190, 187)
        doc.setFontSize(14)
        doc.setFont(undefined, 'bold')
        doc.text('Notes', 20, 197)
        
        doc.setFontSize(10)
        doc.setFont(undefined, 'normal')
        const splitNotes = doc.splitTextToSize(payment.notes, 170)
        doc.text(splitNotes, 20, 207)
      }
      
      // Footer
      const pageHeight = doc.internal.pageSize.height
      doc.setFillColor(240, 240, 240)
      doc.rect(0, pageHeight - 30, 210, 30, 'F')
      
      doc.setFontSize(9)
      doc.setTextColor(100, 100, 100)
      doc.text('Thank you for using Smart Waste Management System', 105, pageHeight - 18, { align: 'center' })
      doc.text('This is a computer-generated receipt and does not require a signature.', 105, pageHeight - 12, { align: 'center' })
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 105, pageHeight - 6, { align: 'center' })
      
      // Save PDF
      doc.save(`Receipt_${payment.receipt.receiptNumber}.pdf`)
      
      toast.success('Receipt downloaded successfully!', { id: 'receipt' })
    } catch (error) {
      console.error('Error generating receipt:', error)
      toast.error('Failed to generate receipt', { id: 'receipt' })
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-100'
      case 'pending':
        return 'text-yellow-600 bg-yellow-100'
      case 'failed':
        return 'text-red-600 bg-red-100'
      case 'refunded':
        return 'text-blue-600 bg-blue-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4" />
      case 'pending':
        return <Clock className="h-4 w-4" />
      case 'failed':
        return <XCircle className="h-4 w-4" />
      case 'refunded':
        return <CreditCard className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getPaymentMethodIcon = (method) => {
    return <CreditCard className="h-4 w-4" />
  }

  const totalPaid = payments
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0)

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
        <h1 className="text-2xl font-bold text-gray-900">Payment History</h1>
      </div>

      {/* Summary Card */}
      <div className="card">
        <div className="flex items-center">
          <div className="p-2 bg-green-100 rounded-lg">
            <CheckCircle className="h-6 w-6 text-green-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Total Amount Paid</p>
            <p className="text-2xl font-bold text-gray-900">LKR {totalPaid.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {payments.length > 0 ? (
        <div className="space-y-4">
          {payments.map((payment) => (
            <div key={payment._id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className={`p-2 rounded-full ${getStatusColor(payment.status)}`}>
                      {getStatusIcon(payment.status)}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Payment #{payment.receipt.receiptNumber}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Transaction: {payment.transactionId}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Amount</p>
                      <p className="font-medium text-gray-900">LKR {payment.amount.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Payment Method</p>
                      <div className="flex items-center space-x-2">
                        {getPaymentMethodIcon(payment.method)}
                        <span className="font-medium text-gray-900 capitalize">
                          {payment.method}
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Date</p>
                      <p className="font-medium text-gray-900">
                        {new Date(payment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {payment.billId && (
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-800">
                        <span className="font-medium">Bill:</span> #{payment.billId.billNumber}
                      </p>
                      <p className="text-sm text-gray-800">
                        <span className="font-medium">Description:</span> {payment.billId.description}
                      </p>
                    </div>
                  )}

                  {payment.paymentDetails && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-900 mb-2">Payment Details:</p>
                      <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                        {payment.paymentDetails.cardLast4 && (
                          <div>
                            <span className="font-medium">Card:</span> ****{payment.paymentDetails.cardLast4}
                          </div>
                        )}
                        {payment.paymentDetails.cardBrand && (
                          <div>
                            <span className="font-medium">Brand:</span> {payment.paymentDetails.cardBrand}
                          </div>
                        )}
                        {payment.paymentDetails.bankName && (
                          <div>
                            <span className="font-medium">Bank:</span> {payment.paymentDetails.bankName}
                          </div>
                        )}
                        {payment.paymentDetails.accountLast4 && (
                          <div>
                            <span className="font-medium">Account:</span> ****{payment.paymentDetails.accountLast4}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {payment.notes && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Notes:</span> {payment.notes}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                        {payment.status}
                      </span>
                      {payment.processedAt && (
                        <span className="text-sm text-gray-600">
                          Processed: {new Date(payment.processedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    {payment.status === 'completed' && (
                      <button 
                        onClick={() => downloadReceipt(payment)}
                        className="btn-secondary text-sm flex items-center space-x-2"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download Receipt</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No payments found</h3>
          <p className="mt-1 text-sm text-gray-500">
            You haven't made any payments yet.
          </p>
        </div>
      )}
    </div>
  )
}

export default PaymentHistory
