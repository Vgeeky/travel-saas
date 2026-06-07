import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { CheckCircle, Loader2, Download, Home, List } from 'lucide-react'
import { bookingsApi, paymentsApi } from '../../api'
import { formatCurrency, formatDate, formatStatus } from '../../utils/format'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function BookingConfirmPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [payMethod, setPayMethod] = useState('transfer')
  const [payRef, setPayRef] = useState('')
  const [paying, setPaying] = useState(false)

  const { data: booking, isLoading, refetch } = useQuery({
    queryKey: ['booking', id],
    queryFn: () => bookingsApi.findOne(id!).then(r => r.data),
    enabled: !!id,
  })

  const handleManualPayment = async () => {
    if (!payRef) { toast.error('Masukkan nomor referensi pembayaran'); return }
    setPaying(true)
    try {
      await paymentsApi.manualPayment(id!, { reference: payRef, method: payMethod })
      toast.success('Pembayaran dikonfirmasi!')
      refetch()
    } catch { toast.error('Gagal konfirmasi') } finally { setPaying(false) }
  }

  if (isLoading) return <div className="flex justify-center py-32"><Loader2 className="animate-spin text-blue-600" size={40} /></div>
  if (!booking) return <div className="text-center py-32">Booking tidak ditemukan</div>

  const status = formatStatus(booking.status)
  const isPaid = booking.paymentStatus === 'paid'

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="card p-8 text-center mb-6">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${isPaid ? 'bg-green-100' : 'bg-blue-100'}`}>
          <CheckCircle size={40} className={isPaid ? 'text-green-600' : 'text-blue-600'} />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900 mb-2">
          {isPaid ? 'Pembayaran Berhasil! 🎉' : 'Booking Berhasil!'}
        </h1>
        <p className="text-gray-500 mb-2">Kode booking Anda:</p>
        <div className="text-3xl font-mono font-bold text-blue-600 bg-blue-50 px-6 py-3 rounded-xl inline-block mb-4">
          {booking.bookingCode}
        </div>
        <span className={`badge text-sm px-3 py-1 ${status.color}`}>{status.label}</span>
      </div>

      {/* Booking details */}
      <div className="card p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Detail Booking</h2>
        <div className="space-y-3 text-sm">
          <Row label="Tipe" value={booking.type === 'flight' ? '✈ Penerbangan' : booking.type === 'hotel' ? '🏨 Hotel' : '🗺 Tour'} />
          <Row label="Kontak" value={booking.contactName} />
          <Row label="Email" value={booking.contactEmail} />
          <Row label="Telepon" value={booking.contactPhone} />
          <div className="border-t border-gray-100 pt-3">
            <Row label="Subtotal" value={formatCurrency(booking.subtotal)} />
            {booking.tax > 0 && <Row label="Pajak" value={formatCurrency(booking.tax)} />}
            <div className="flex justify-between font-bold text-base mt-1">
              <span>Total</span>
              <span className="text-blue-600">{formatCurrency(booking.total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment section */}
      {!isPaid && (
        <div className="card p-6 mb-6">
          <h2 className="font-bold text-gray-900 mb-4">Konfirmasi Pembayaran</h2>
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4 text-sm text-yellow-800">
            <p className="font-semibold mb-1">Transfer ke rekening:</p>
            <p>BCA • 123-456-7890 • a/n PT Travel SaaS Indonesia</p>
            <p className="mt-1">Jumlah: <strong>{formatCurrency(booking.total)}</strong></p>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">METODE PEMBAYARAN</label>
              <select className="input" value={payMethod} onChange={e => setPayMethod(e.target.value)}>
                <option value="transfer">Transfer Bank</option>
                <option value="bca_va">BCA Virtual Account</option>
                <option value="mandiri_va">Mandiri Virtual Account</option>
                <option value="gopay">GoPay</option>
                <option value="ovo">OVO</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">NOMOR REFERENSI / BUKTI TRANSFER</label>
              <input className="input" placeholder="Masukkan nomor referensi transaksi" value={payRef}
                onChange={e => setPayRef(e.target.value)} />
            </div>
            <button onClick={handleManualPayment} disabled={paying} className="btn-primary w-full justify-center py-3">
              {paying ? <Loader2 className="animate-spin" size={18} /> : 'Konfirmasi Pembayaran'}
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Link to="/" className="btn-secondary flex-1 justify-center">
          <Home size={16} /> Beranda
        </Link>
        <Link to="/my-bookings" className="btn-primary flex-1 justify-center">
          <List size={16} /> My Bookings
        </Link>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-gray-600">
      <span className="text-gray-400">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  )
}
