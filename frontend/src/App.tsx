import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from './store/authStore'
import { useTenantStore } from './store/tenantStore'
import { tenantsApi } from './api'

// Layouts
import PublicLayout from './components/layout/PublicLayout'
import AdminLayout from './components/layout/AdminLayout'

// Public pages
import HomePage from './pages/public/HomePage'
import FlightsPage from './pages/public/FlightsPage'
import FlightDetailPage from './pages/public/FlightDetailPage'
import HotelsPage from './pages/public/HotelsPage'
import HotelDetailPage from './pages/public/HotelDetailPage'
import ToursPage from './pages/public/ToursPage'
import TourDetailPage from './pages/public/TourDetailPage'
import LoginPage from './pages/public/LoginPage'
import RegisterPage from './pages/public/RegisterPage'
import BookingPage from './pages/public/BookingPage'
import BookingConfirmPage from './pages/public/BookingConfirmPage'
import MyBookingsPage from './pages/public/MyBookingsPage'

// Admin pages
import DashboardPage from './pages/admin/DashboardPage'
import AdminFlightsPage from './pages/admin/AdminFlightsPage'
import AdminHotelsPage from './pages/admin/AdminHotelsPage'
import AdminToursPage from './pages/admin/AdminToursPage'
import AdminBookingsPage from './pages/admin/AdminBookingsPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  const { isAuthenticated, user } = useAuthStore()
  const { setTenant } = useTenantStore()

  // Load tenant theme on mount
  useEffect(() => {
    const loadTenant = async () => {
      try {
        const res = await tenantsApi.getMe()
        setTenant(res.data)
      } catch {}
    }
    if (isAuthenticated && user?.tenantId) loadTenant()
  }, [isAuthenticated])

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/flights" element={<FlightsPage />} />
          <Route path="/flights/:id" element={<FlightDetailPage />} />
          <Route path="/hotels" element={<HotelsPage />} />
          <Route path="/hotels/:id" element={<HotelDetailPage />} />
          <Route path="/tours" element={<ToursPage />} />
          <Route path="/tours/:id" element={<TourDetailPage />} />
          <Route path="/booking/:type/:id" element={
            <ProtectedRoute><BookingPage /></ProtectedRoute>
          } />
          <Route path="/booking/confirm/:id" element={
            <ProtectedRoute><BookingConfirmPage /></ProtectedRoute>
          } />
          <Route path="/my-bookings" element={
            <ProtectedRoute><MyBookingsPage /></ProtectedRoute>
          } />
        </Route>

        {/* Auth routes (no layout) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Admin routes */}
        <Route path="/admin" element={
          <ProtectedRoute roles={['super_admin', 'tenant_admin', 'tenant_staff']}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<DashboardPage />} />
          <Route path="flights" element={<AdminFlightsPage />} />
          <Route path="hotels" element={<AdminHotelsPage />} />
          <Route path="tours" element={<AdminToursPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
