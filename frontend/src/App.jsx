import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AdminRoute } from './components/AdminRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyEmail from './pages/VerifyEmail'
import AccountVerified from './pages/AccountVerified'
import Dashboard from './pages/Dashboard'
import ScheduleCollection from './pages/ScheduleCollection'
import MyCollections from './pages/MyCollections'
import MyBills from './pages/MyBills'
import Payment from './pages/Payment'
import PaymentHistory from './pages/PaymentHistory'
import MyBin from './pages/MyBin'
import BindDevice from './pages/BindDevice'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminCollections from './pages/admin/AdminCollections'
import AdminBills from './pages/admin/AdminBills'
import AdminAnalytics from './pages/admin/AdminAnalytics'
import AuthorityScanner from './pages/admin/AuthorityScanner'

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/account-verified" element={<AccountVerified />} />
          
          {/* Device Binding (can be done during signup or later) */}
          <Route path="/bind-device" element={
            <ProtectedRoute>
              <BindDevice />
            </ProtectedRoute>
          } />
          
          {/* Protected routes */}
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="schedule" element={<ScheduleCollection />} />
            <Route path="collections" element={<MyCollections />} />
            <Route path="bills" element={<MyBills />} />
            <Route path="bills/:id/pay" element={<Payment />} />
            <Route path="payment-history" element={<PaymentHistory />} />
            <Route path="my-bin" element={<MyBin />} />
            
            {/* Admin routes */}
            <Route path="admin" element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } />
            <Route path="admin/collections" element={
              <AdminRoute>
                <AdminCollections />
              </AdminRoute>
            } />
            <Route path="admin/bills" element={
              <AdminRoute>
                <AdminBills />
              </AdminRoute>
            } />
            <Route path="admin/analytics" element={
              <AdminRoute>
                <AdminAnalytics />
              </AdminRoute>
            } />
            <Route path="admin/scanner" element={
              <AdminRoute>
                <AuthorityScanner />
              </AdminRoute>
            } />
          </Route>
        </Routes>
      </div>
    </AuthProvider>
  )
}

export default App
