import { NavLink } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { 
  Home, 
  Calendar, 
  Package, 
  CreditCard, 
  History, 
  QrCode,
  Smartphone,
  BarChart3,
  Users,
  FileText,
  Settings,
  Scan
} from 'lucide-react'

const Sidebar = () => {
  const { isAdmin } = useAuth()

  const userNavItems = [
    { to: '/', icon: Home, label: 'Dashboard' },
    { to: '/my-bin', icon: QrCode, label: 'My Smart Bin' },
    { to: '/schedule', icon: Calendar, label: 'Schedule Collection' },
    { to: '/collections', icon: Package, label: 'My Collections' },
    { to: '/bills', icon: CreditCard, label: 'My Bills' },
    { to: '/payment-history', icon: History, label: 'Payment History' },
  ]

  const adminNavItems = [
    { to: '/admin', icon: BarChart3, label: 'Admin Dashboard' },
    { to: '/admin/scanner', icon: Scan, label: 'QR Scanner' },
    { to: '/admin/collections', icon: Package, label: 'All Collections' },
    { to: '/admin/bills', icon: CreditCard, label: 'All Bills' },
    { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  ]

  const NavItem = ({ to, icon: Icon, label }) => (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
          isActive
            ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-600'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`
      }
    >
      <Icon className="h-5 w-5" />
      <span>{label}</span>
    </NavLink>
  )

  return (
    <aside className="w-64 bg-white shadow-sm border-r border-gray-200">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">
          Navigation
        </h2>
        
        <nav className="space-y-2">
          {/* User Navigation */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              User Menu
            </h3>
            <div className="space-y-1">
              {userNavItems.map((item) => (
                <NavItem key={item.to} {...item} />
              ))}
            </div>
          </div>

          {/* Admin Navigation */}
          {isAdmin() && (
            <div className="mt-8">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Admin Menu
              </h3>
              <div className="space-y-1">
                {adminNavItems.map((item) => (
                  <NavItem key={item.to} {...item} />
                ))}
              </div>
            </div>
          )}
        </nav>
      </div>
    </aside>
  )
}

export default Sidebar
