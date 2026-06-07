import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Check, X, Eye } from 'lucide-react'
import { bookingsApi } from '../../api'
import { formatCurrency, formatDate, formatStatus } from '../../utils/format'
import toast from 'react-hot-toast'

export default function AdminBookingsPage() {
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [page, setPage] = useState(1)
  const [viewBooking, setViewBooking] = useState<any>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-bookings', page, statusFilter, typeFilter],
    queryFn: () => bookingsApi.findAll({ page, limit: 20, status: statusFilter || undefined, type: typeFilter || undefined }).then(r => r.data),
  })

  const confirmMut = useMutation({
    mutationFn: (id: string) => bookingsApi.confirm(id),
    onSuccess: () => { toast.success('Booking dikonfirmasi'); qc.invalidateQueries({ queryKey: ['admin-bookings'] }) },
  })

  const cancelMut = useMutation({
    mutationFn: (id: string) => bookingsApi.cancel(id, 'Dibatalkan oleh admin'),
    onSuccess: () => { toast.success('Booking dibatalkan'); qc.invalidateQueries({ queryKey: ['admin-bookings'] }) },
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Booking</h1>
          <p className="text-gray-500 text-sm">Kelola semua booking pelanggan</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-5 flex flex-wrap gap-3">
        <select className="input max-w-[180px]" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
          <option value="">Semua Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Dikonfirmasi</option>
          <option value="paid">Lunas</option>
          <option value="cancelled">Dibatalkan</option>
        </select>
        <select className="input max-w-[160px]" value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1) }}>
          <option value="">Semua Tipe</option>
          <option value="flight">Penerbangan</option>
          <option value="hotel">Hotel</option>
          <option value="tour">Tour</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Kode', 'Pelanggan', 'Tipe', 'Tanggal', 'Total', 'Status', 'Bayar', 'Aksi'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data?.data?.map((b: any) => {
                  const status = formatStatus(b.status)
                  const payStatus = { unpaid: { label: 'Belum Bayar', color: 'bg-red-100 text-red-700' }, paid: { label: 'Lunas', color: 'bg-green-100 text-green-700' }, partial: { label: 'Sebagian', color: 'bg-yellow-100 text-yellow-700' } }[b.paymentStatus] || { label: b.paymentStatus, color: 'bg-gray-100 text-gray-600' }
                  return (
                    <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-blue-600">{b.bookingCode}</td>
                      <td className="py-3 px-4">
                        <div>{b.contactName}</div>
                        <div className="text-xs text-gray-400">{b.contactEmail}</div>
                      </td>
                      <td className="py-3 px-4 capitalize">
                        {b.type === 'flight' ? '✈' : b.type === 'hotel' ? '🏨' : '🗺'} {b.type}
                      </td>
                      <td className="py-3 px-4 text-gray-500 text-xs">{formatDate(b.createdAt)}</td>
                      <td className="py-3 px-4 font-semibold">{formatCurrency(b.total)}</td>
                      <td className="py-3 px-4"><span className={`badge text-xs ${status.color}`}>{status.label}</span></td>
                      <td className="py-3 px-4"><span className={`badge text-xs ${payStatus.color}`}>{payStatus.label}</span></td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1">
                          <button onClick={() => setViewBooking(b)} className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg" title="Detail">
                            <Eye size={14} />
                          </button>
                          {b.status === 'pending' && (
                            <button onClick={() => confirmMut.mutate(b.id)} className="p-1.5 hover:bg-green-50 text-green-600 rounded-lg" title="Konfirmasi">
                              <Check size={14} />
                            </button>
                          )}
                          {!['cancelled', 'completed'].includes(b.status) && (
                            <button onClick={() => { if(confirm('Batalkan booking ini?')) cancelMut.mutate(b.id) }}
                              className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg" title="Batalkan">
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">Total: {data?.total}</span>
              <div className="flex gap-2">
                <button disabled={page===1} onClick={() => setPage(p=>p-1)} className="btn-secondary text-xs py-1.5 px-3">← Prev</button>
                <button disabled={page*20>=(data?.total||0)} onClick={() => setPage(p=>p+1)} className="btn-secondary text-xs py-1.5 px-3">Next →</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {viewBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="font-bold text-xl">Detail Booking</h2>
              <button onClick={() => setViewBooking(null)} className="p-2 hover:bg-gray-100 rounded-xl"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ['Kode', viewBooking.bookingCode],
                  ['Tipe', viewBooking.type],
                  ['Nama', viewBooking.contactName],
                  ['Email', viewBooking.contactEmail],
                  ['Telepon', viewBooking.contactPhone],
                  ['Total', formatCurrency(viewBooking.total)],
                  ['Status', viewBooking.status],
                  ['Pembayaran', viewBooking.paymentStatus],
                ].map(([k, v]) => (
                  <div key={k} className="bg-gray-50 rounded-xl p-3">
                    <div className="text-xs text-gray-400 mb-0.5">{k}</div>
                    <div className="font-semibold text-gray-900">{v}</div>
                  </div>
                ))}
              </div>
              {viewBooking.details?.passengers && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-2">PENUMPANG</p>
                  {viewBooking.details.passengers.map((p: any, i: number) => (
                    <div key={i} className="bg-gray-50 rounded-xl p-3 mb-2 text-sm">
                      <div className="font-semibold">{p.firstName} {p.lastName}</div>
                      <div className="text-gray-400">ID: {p.idNumber}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
