import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Loader2, Plane, Hotel, Map, ChevronRight } from 'lucide-react'
import { bookingsApi } from '../../api'
import { formatCurrency, formatDate, formatStatus } from '../../utils/format'

const typeIcon: Record<string, React.ReactNode> = {
  flight: <Plane size={16} className="text-blue-500" />,
  hotel: <Hotel size={16} className="text-purple-500" />,
  tour: <Map size={16} className="text-teal-500" />,
}

export default function MyBookingsPage() {
  const { data: bookings, isLoading } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => bookingsApi.myBookings().then(r => r.data),
  })

  if (isLoading) return (
    <div className="flex justify-center py-32"><Loader2 className="animate-spin text-blue-600" size={40} /></div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-extrabold text-gray-900 mb-6">Booking Saya</h1>
      {!bookings?.length ? (
        <div className="card text-center py-24">
          <Plane className="mx-auto text-gray-200 mb-4" size={56} />
          <h3 className="font-semibold text-gray-500 text-lg mb-2">Belum Ada Booking</h3>
          <p className="text-gray-400 text-sm mb-6">Ayo mulai perjalananmu!</p>
          <Link to="/flights" className="btn-primary inline-flex">Cari Tiket</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b: any) => {
            const status = formatStatus(b.status)
            return (
              <Link to={`/booking/confirm/${b.id}`} key={b.id}
                className="card p-5 flex items-center gap-4 hover:shadow-md transition-all hover:border-blue-200 border">
                <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center shrink-0">
                  {typeIcon[b.type]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono font-bold text-gray-900">{b.bookingCode}</span>
                    <span className={`badge text-xs ${status.color}`}>{status.label}</span>
                  </div>
                  <div className="text-sm text-gray-500">{b.contactName} · {formatDate(b.createdAt)}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-blue-600">{formatCurrency(b.total)}</div>
                  <ChevronRight size={16} className="text-gray-300 ml-auto mt-1" />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
