import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Hotel, Star, MapPin, Check, Loader2, ChevronRight } from 'lucide-react'
import { hotelsApi, bookingsApi } from '../../api'
import { formatCurrency, formatDate } from '../../utils/format'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'

export default function HotelDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [selectedRoom, setSelectedRoom] = useState<any>(null)
  const [bookingForm, setBookingForm] = useState({ checkIn: '', checkOut: '', guests: 1 })
  const [contact, setContact] = useState({ name: '', email: '', phone: '' })
  const [submitting, setSubmitting] = useState(false)

  const { data: hotel, isLoading } = useQuery({
    queryKey: ['hotel', id],
    queryFn: () => hotelsApi.findOne(id!).then(r => r.data),
    enabled: !!id,
  })

  const nights = bookingForm.checkIn && bookingForm.checkOut
    ? Math.max(1, Math.ceil((new Date(bookingForm.checkOut).getTime() - new Date(bookingForm.checkIn).getTime()) / 86400000))
    : 1

  const totalPrice = selectedRoom ? selectedRoom.basePrice * nights : 0

  const handleBook = async () => {
    if (!isAuthenticated) { navigate('/login'); return }
    if (!selectedRoom) { toast.error('Pilih tipe kamar'); return }
    if (!bookingForm.checkIn || !bookingForm.checkOut) { toast.error('Pilih tanggal check-in & check-out'); return }
    if (!contact.name || !contact.email || !contact.phone) { toast.error('Lengkapi data kontak'); return }
    setSubmitting(true)
    try {
      const res = await bookingsApi.create({
        type: 'hotel', hotelId: id,
        details: { checkIn: bookingForm.checkIn, checkOut: bookingForm.checkOut, guests: bookingForm.guests, roomType: selectedRoom.type, rooms: 1 },
        contactName: contact.name, contactEmail: contact.email, contactPhone: contact.phone,
        subtotal: totalPrice, tax: 0, total: totalPrice,
      })
      toast.success('Booking hotel berhasil!')
      navigate(`/booking/confirm/${res.data.id}`)
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Gagal booking')
    } finally { setSubmitting(false) }
  }

  if (isLoading) return <div className="flex justify-center py-32"><Loader2 className="animate-spin text-blue-600" size={40} /></div>
  if (!hotel) return <div className="text-center py-32 text-gray-500">Hotel tidak ditemukan</div>

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="text-sm text-blue-600 hover:underline mb-6">← Kembali</button>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="card p-6">
            <div className="flex items-start justify-between mb-2">
              <h1 className="text-2xl font-extrabold text-gray-900">{hotel.name}</h1>
              <div className="flex">
                {Array.from({ length: hotel.starRating || 3 }).map((_,i) => (
                  <Star key={i} size={16} className="text-yellow-400 fill-yellow-400" />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-1 text-gray-500 text-sm mb-4">
              <MapPin size={14} /> {hotel.address || `${hotel.city}, ${hotel.country}`}
            </div>
            {hotel.description && <p className="text-gray-600 text-sm leading-relaxed">{hotel.description}</p>}
            {hotel.amenities?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {hotel.amenities.map((a: string) => (
                  <span key={a} className="flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2 py-1 rounded-lg">
                    <Check size={10} /> {a}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Rooms */}
          <div className="card p-6">
            <h2 className="font-bold text-gray-900 text-lg mb-4">Pilih Kamar</h2>
            <div className="space-y-3">
              {hotel.rooms?.map((room: any, i: number) => (
                <div key={i}
                  onClick={() => setSelectedRoom(room)}
                  className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${selectedRoom?.type === room.type ? 'border-blue-500 bg-blue-50' : 'border-gray-100 hover:border-blue-200'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-gray-900">{room.type}</div>
                      <div className="text-sm text-gray-500 mt-0.5">{room.description}</div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {room.amenities?.map((a: string) => (
                          <span key={a} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{a}</span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-xl font-extrabold text-blue-600">{formatCurrency(room.basePrice)}</div>
                      <div className="text-xs text-gray-400">/malam</div>
                      <div className="text-xs text-gray-400 mt-1">Maks. {room.maxOccupancy} tamu</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-4">Data Kontak</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[['NAMA', 'name', 'text', 'Nama lengkap'], ['EMAIL', 'email', 'email', 'Email aktif'], ['NO. HP', 'phone', 'tel', 'Nomor WhatsApp']].map(([label, key, type, ph]) => (
                <div key={key}>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">{label}</label>
                  <input type={type} className="input" placeholder={ph} value={(contact as any)[key]}
                    onChange={e => setContact({ ...contact, [key]: e.target.value })} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Price summary */}
        <div>
          <div className="card p-6 sticky top-24">
            <h3 className="font-bold text-gray-900 mb-5">Ringkasan Pemesanan</h3>
            <div className="space-y-3 mb-5">
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">CHECK-IN</label>
                <input type="date" className="input" value={bookingForm.checkIn}
                  onChange={e => setBookingForm({ ...bookingForm, checkIn: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">CHECK-OUT</label>
                <input type="date" className="input" value={bookingForm.checkOut}
                  onChange={e => setBookingForm({ ...bookingForm, checkOut: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">JUMLAH TAMU</label>
                <input type="number" min={1} className="input" value={bookingForm.guests}
                  onChange={e => setBookingForm({ ...bookingForm, guests: +e.target.value })} />
              </div>
            </div>
            {selectedRoom && (
              <div className="text-sm space-y-2 mb-4 p-3 bg-gray-50 rounded-xl">
                <div className="flex justify-between text-gray-600">
                  <span>{selectedRoom.type}</span><span>{formatCurrency(selectedRoom.basePrice)}/malam</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Durasi</span><span>{nights} malam</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-2">
                  <span>Total</span><span className="text-blue-600 text-lg">{formatCurrency(totalPrice)}</span>
                </div>
              </div>
            )}
            <button onClick={handleBook} disabled={submitting} className="btn-primary w-full justify-center py-3 text-base">
              {submitting ? <Loader2 className="animate-spin" size={18} /> : <>Pesan Sekarang <ChevronRight size={18} /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
