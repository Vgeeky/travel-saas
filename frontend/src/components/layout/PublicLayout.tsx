import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Plane, Hotel, Map, Menu, X, LogOut, User, ChevronDown } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useTenantStore } from '../../store/tenantStore'

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { isAuthenticated, user, logout } = useAuthStore()
  const { tenant } = useTenantStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const brandName = tenant?.name || 'TravelSaaS'
  const primaryColor = tenant?.primaryColor || '#2563eb'

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 font-bold text-xl">
              {tenant?.logo
                ? <img src={tenant.logo} alt={brandName} className="h-8" />
                : <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                       style={{ background: primaryColor }}>
                    {brandName[0]}
                  </div>
              }
              <span className="text-gray-900">{brandName}</span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-1">
              <NavLink to="/flights" icon={<Plane size={16} />} label="Penerbangan" />
              <NavLink to="/hotels" icon={<Hotel size={16} />} label="Hotel" />
              <NavLink to="/tours" icon={<Map size={16} />} label="Paket Tour" />
            </div>

            {/* Auth area */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors px-3 py-2 rounded-lg hover:bg-gray-50"
                  >
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-700 text-xs font-bold">
                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                      </span>
                    </div>
                    <span>{user?.firstName}</span>
                    <ChevronDown size={14} />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                      <Link to="/my-bookings" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => setUserMenuOpen(false)}>
                        <User size={14} /> My Bookings
                      </Link>
                      {(user?.role === 'tenant_admin' || user?.role === 'tenant_staff' || user?.role === 'super_admin') && (
                        <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                              onClick={() => setUserMenuOpen(false)}>
                          <Map size={14} /> Admin Panel
                        </Link>
                      )}
                      <hr className="my-1 border-gray-100" />
                      <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                        <LogOut size={14} /> Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors px-3 py-2">
                    Masuk
                  </Link>
                  <Link to="/register" className="btn-primary text-sm py-2 px-4">
                    Daftar
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white py-3 px-4 space-y-1">
            <MobileNavLink to="/flights" label="✈ Penerbangan" onClick={() => setMenuOpen(false)} />
            <MobileNavLink to="/hotels" label="🏨 Hotel" onClick={() => setMenuOpen(false)} />
            <MobileNavLink to="/tours" label="🗺 Paket Tour" onClick={() => setMenuOpen(false)} />
            {isAuthenticated ? (
              <>
                <MobileNavLink to="/my-bookings" label="📋 My Bookings" onClick={() => setMenuOpen(false)} />
                <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600">
                  🚪 Logout
                </button>
              </>
            ) : (
              <>
                <MobileNavLink to="/login" label="Masuk" onClick={() => setMenuOpen(false)} />
                <MobileNavLink to="/register" label="Daftar" onClick={() => setMenuOpen(false)} />
              </>
            )}
          </div>
        )}
      </nav>

      {/* Main content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="text-white font-bold text-lg mb-3">{brandName}</div>
            <p className="text-sm leading-relaxed">Platform travel terpercaya untuk memesan tiket pesawat, hotel, dan paket wisata.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Layanan</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/flights" className="hover:text-white transition-colors">Tiket Pesawat</Link></li>
              <li><Link to="/hotels" className="hover:text-white transition-colors">Hotel</Link></li>
              <li><Link to="/tours" className="hover:text-white transition-colors">Paket Tour</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Bantuan</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Cara Booking</a></li>
              <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Hubungi Kami</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Kontak</h4>
            {tenant?.email && <p className="text-sm mb-1">{tenant.email}</p>}
            {tenant?.phone && <p className="text-sm">{tenant.phone}</p>}
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-8 pt-6 border-t border-gray-800 text-sm text-center">
          © {new Date().getFullYear()} {brandName}. All rights reserved.
        </div>
      </footer>
    </div>
  )
}

function NavLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <Link to={to} className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors px-3 py-2 rounded-lg hover:bg-blue-50">
      {icon} {label}
    </Link>
  )
}

function MobileNavLink({ to, label, onClick }: { to: string; label: string; onClick: () => void }) {
  return (
    <Link to={to} onClick={onClick} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg">
      {label}
    </Link>
  )
}
