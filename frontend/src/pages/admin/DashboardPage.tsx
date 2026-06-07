import { useQuery } from '@tanstack/react-query'
import { Loader2, TrendingUp, BookOpen, Users, DollarSign } from 'lucide-react'
import { bookingsApi, usersApi, flightsApi } from '../../api'
import { formatCurrency } from '../../utils/format'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts'

const MOCK_REVENUE = [
  { month: 'Jan', revenue: 12000000 }, { month: 'Feb', revenue: 19500000 },
  { month: 'Mar', revenue: 15000000 }, { month: 'Apr', revenue: 22000000 },
  { month: 'Mei', revenue: 28000000 }, { month: 'Jun', revenue: 31000000 },
]

const MOCK_BOOKINGS = [
  { month: 'Jan', flight: 40, hotel: 24, tour: 18 },
  { month: 'Feb', flight: 55, hotel: 32, tour: 22 },
  { month: 'Mar', flight: 48, hotel: 28, tour: 19 },
  { month: 'Apr', flight: 70, hotel: 45, tour: 30 },
  { month: 'Mei', flight: 85, hotel: 52, tour: 38 },
  { month: 'Jun', flight: 95, hotel: 60, tour: 42 },
]

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['booking-stats'],
    queryFn: () => bookingsApi.stats().then(r => r.data),
  })

  const statCards = [
    { label: 'Total Booking', value: stats?.totalBookings ?? 0, icon: <BookOpen size={22} />, color: 'blue', format: 'number' },
    { label: 'Booking Lunas', value: stats?.confirmedBookings ?? 0, icon: <TrendingUp size={22} />, color: 'green', format: 'number' },
    { label: 'Menunggu Bayar', value: stats?.pendingBookings ?? 0, icon: <Users size={22} />, color: 'yellow', format: 'number' },
    { label: 'Total Pendapatan', value: stats?.totalRevenue ?? 0, icon: <DollarSign size={22} />, color: 'purple', format: 'currency' },
  ]

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    purple: 'bg-purple-50 text-purple-600',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Ringkasan performa bisnis Anda</p>
      </div>

      {/* Stats */}
      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((s) => (
            <div key={s.label} className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[s.color]}`}>
                  {s.icon}
                </div>
              </div>
              <div className="text-2xl font-extrabold text-gray-900">
                {s.format === 'currency' ? formatCurrency(s.value) : s.value.toLocaleString()}
              </div>
              <div className="text-sm text-gray-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-bold text-gray-900 mb-5">Pendapatan 6 Bulan Terakhir</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MOCK_REVENUE}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `${v/1000000}jt`} />
              <Tooltip formatter={(v: any) => formatCurrency(v)} />
              <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="url(#rev)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="font-bold text-gray-900 mb-5">Booking per Kategori</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MOCK_BOOKINGS}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="flight" name="Penerbangan" fill="#3b82f6" radius={[4,4,0,0]} />
              <Bar dataKey="hotel" name="Hotel" fill="#8b5cf6" radius={[4,4,0,0]} />
              <Bar dataKey="tour" name="Tour" fill="#10b981" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent bookings */}
      <RecentBookings />
    </div>
  )
}

function RecentBookings() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-bookings-recent'],
    queryFn: () => bookingsApi.findAll({ limit: 5 }).then(r => r.data),
  })

  return (
    <div className="card p-5">
      <h2 className="font-bold text-gray-900 mb-4">Booking Terbaru</h2>
      {isLoading ? <Loader2 className="animate-spin text-blue-600" size={24} /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {['Kode', 'Pelanggan', 'Tipe', 'Total', 'Status'].map(h => (
                  <th key={h} className="text-left py-3 px-2 text-xs font-semibold text-gray-400 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data?.data?.map((b: any) => {
                const { label, color } = { pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700' }, paid: { label: 'Lunas', color: 'bg-green-100 text-green-700' }, confirmed: { label: 'Dikonfirmasi', color: 'bg-blue-100 text-blue-700' }, cancelled: { label: 'Batal', color: 'bg-red-100 text-red-700' } }[b.status] || { label: b.status, color: 'bg-gray-100 text-gray-700' }
                return (
                  <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-2 font-mono font-semibold text-blue-600">{b.bookingCode}</td>
                    <td className="py-3 px-2">{b.contactName}</td>
                    <td className="py-3 px-2 capitalize">{b.type}</td>
                    <td className="py-3 px-2 font-semibold">{formatCurrency(b.total)}</td>
                    <td className="py-3 px-2"><span className={`badge text-xs ${color}`}>{label}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
