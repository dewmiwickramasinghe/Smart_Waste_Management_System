import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from '../utils/axios'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import { CreditCard, Clock, CheckCircle, AlertTriangle, FileText, Download } from 'lucide-react'

const MyBills = () => {
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchBills()
  }, [])

  const fetchBills = async () => {
    try {
      const response = await axios.get('/bills/my-bills')
      setBills(response.data.data || [])
    } catch (error) {
      console.error('Error fetching bills:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-100'
      case 'paid':
        return 'text-green-600 bg-green-100'
      case 'overdue':
        return 'text-red-600 bg-red-100'
      case 'cancelled':
        return 'text-gray-600 bg-gray-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />
      case 'paid':
        return <CheckCircle className="h-4 w-4" />
      case 'overdue':
        return <AlertTriangle className="h-4 w-4" />
      case 'cancelled':
        return <FileText className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const downloadReceipt = async (bill) => {
    try {
      toast.loading('Generating receipt...', { id: 'receipt' })
      
      // Create PDF
      const doc = new jsPDF()
      
      // Header
      doc.setFillColor(37, 99, 235) // Blue color
      doc.rect(0, 0, 210, 40, 'F')
      
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(24)
      doc.text('BILL RECEIPT', 105, 20, { align: 'center' })
      
      doc.setFontSize(12)
      doc.text('Smart Waste Management System', 105, 30, { align: 'center' })
      
      // Reset text color
      doc.setTextColor(0, 0, 0)
      
      // Bill details
      doc.setFontSize(10)
      doc.text(`Bill Number: ${bill.billNumber}`, 20, 55)
      doc.text(`Date: ${new Date(bill.createdAt).toLocaleDateString()}`, 20, 62)
      doc.text(`Status: ${bill.status.toUpperCase()}`, 20, 69)
      if (bill.paidDate) {
        doc.text(`Paid Date: ${new Date(bill.paidDate).toLocaleDateString()}`, 20, 76)
      }
      
      // Divider
      doc.setDrawColor(200, 200, 200)
      doc.line(20, 85, 190, 85)
      
      // Bill Information
      doc.setFontSize(14)
      doc.setFont(undefined, 'bold')
      doc.text('Bill Information', 20, 95)
      
      doc.setFontSize(11)
      doc.setFont(undefined, 'normal')
      doc.text(`Description:`, 20, 105)
      doc.text(`${bill.description || 'Waste collection service'}`, 70, 105)
      
      doc.text(`Amount:`, 20, 113)
      doc.setFont(undefined, 'bold')
      doc.text(`LKR ${bill.totalAmount.toFixed(2)}`, 70, 113)
      
      doc.setFont(undefined, 'normal')
      doc.text(`Bill Type:`, 20, 121)
      doc.text(`${bill.billType}`, 70, 121)
      
      if (bill.dueDate) {
        doc.text(`Due Date:`, 20, 129)
        doc.text(`${new Date(bill.dueDate).toLocaleDateString()}`, 70, 129)
      }
      
      // Items
      if (bill.items && bill.items.length > 0) {
        doc.line(20, 137, 190, 137)
        doc.setFontSize(14)
        doc.setFont(undefined, 'bold')
        doc.text('Bill Items', 20, 147)
        
        let yPos = 157
        doc.setFontSize(10)
        doc.setFont(undefined, 'normal')
        
        bill.items.forEach(item => {
          doc.text(item.description, 20, yPos)
          doc.text(`LKR ${item.amount.toFixed(2)}`, 150, yPos)
          yPos += 8
        })
      }
      
      // Footer
      const pageHeight = doc.internal.pageSize.height
      doc.setFillColor(240, 240, 240)
      doc.rect(0, pageHeight - 30, 210, 30, 'F')
      
      doc.setFontSize(9)
      doc.setTextColor(100, 100, 100)
      doc.text('Thank you for using Smart Waste Management System', 105, pageHeight - 18, { align: 'center' })
      doc.text('This is a computer-generated receipt.', 105, pageHeight - 12, { align: 'center' })
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 105, pageHeight - 6, { align: 'center' })
      
      // Save PDF
      doc.save(`Bill_${bill.billNumber}.pdf`)
      
      toast.success('Receipt downloaded successfully!', { id: 'receipt' })
    } catch (error) {
      console.error('Error generating receipt:', error)
      toast.error('Failed to generate receipt', { id: 'receipt' })
    }
  }

  const filteredBills = filter === 'all' 
    ? bills 
    : bills.filter(b => b.status === filter)

  const totalPending = bills.filter(b => b.status === 'pending').reduce((sum, b) => sum + b.totalAmount, 0)
  const totalOverdue = bills.filter(b => b.status === 'overdue').reduce((sum, b) => sum + b.totalAmount, 0)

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
        <h1 className="text-2xl font-bold text-gray-900">My Bills</h1>
        <div className="flex space-x-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input-field"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Bills</p>
              <p className="text-2xl font-bold text-gray-900">${totalPending.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Overdue Bills</p>
              <p className="text-2xl font-bold text-gray-900">${totalOverdue.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Bills</p>
              <p className="text-2xl font-bold text-gray-900">{bills.length}</p>
            </div>
          </div>
        </div>
      </div>

      {filteredBills.length > 0 ? (
        <div className="space-y-4">
          {filteredBills.map((bill) => (
            <div key={bill._id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className={`p-2 rounded-full ${getStatusColor(bill.status)}`}>
                      {getStatusIcon(bill.status)}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Bill #{bill.billNumber}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {bill.description}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Amount</p>
                      <p className="font-medium text-gray-900">${bill.totalAmount.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Due Date</p>
                      <p className="font-medium text-gray-900">
                        {new Date(bill.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Bill Type</p>
                      <p className="font-medium text-gray-900 capitalize">{bill.billType}</p>
                    </div>
                  </div>

                  {bill.items && bill.items.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-900 mb-2">Bill Items:</p>
                      <div className="space-y-1">
                        {bill.items.map((item, index) => (
                          <div key={index} className="flex justify-between text-sm text-gray-600">
                            <span>{item.description}</span>
                            <span>${item.amount.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(bill.status)}`}>
                        {bill.status}
                      </span>
                      {bill.paidDate && (
                        <span className="text-sm text-gray-600">
                          Paid: {new Date(bill.paidDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <div className="flex space-x-2">
                      {bill.status === 'paid' && (
                        <button
                          onClick={() => downloadReceipt(bill)}
                          className="btn-secondary text-sm flex items-center space-x-2"
                        >
                          <Download className="h-4 w-4" />
                          <span>Download Receipt</span>
                        </button>
                      )}
                      
                      {['pending', 'overdue'].includes(bill.status) && (
                        <Link
                          to={`/bills/${bill._id}/pay`}
                          className="btn-primary text-sm"
                        >
                          Pay Now
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No bills found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {filter === 'all' 
              ? "You don't have any bills yet."
              : `No bills found with status "${filter}".`
            }
          </p>
        </div>
      )}
    </div>
  )
}

export default MyBills
