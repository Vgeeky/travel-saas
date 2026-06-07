import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Map, Clock, Users, Check, X, ChevronDown, ChevronUp, Loader2, ChevronRight } from 'lucide-react'
import { toursApi, bookingsApi } from '../../api'
import { formatCurrency } from '../../utils/format'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'

export default function TourDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [persons, setPersons] = useState(2)
  const [selectedDate, setSelectedDate] = useState('')
  const [contact, setContact] = useState({ name: '', email: '', phone: '' })
  const [openDay, setOpenDay] = useState<number | null>(0)
  const [submitting, setSubmitting] = useState(false)

  const { data: tour, isLoading } = useQuery({
    queryKey: ['tour', id],
    queryFn: () => toursApi.findOne(id!).then(r => r.data),
    enabled: !!id,
  })

  const totalPrice = tour ? tour.pricePerPerson * persons : 0

  const handleBook = async () => {
    if (!isAuthenticated) { navigate('/login'); return }
    if (!selectedDate) { toast.error('Pilih tanggal keberangkatan'); return }
    if (!contact.name || !contact.email) { toast.error('Lengkapi data kontak'); return }
    setSubmitting(true)
    try {
      const res = await bookingsApi.create({
        type: 'tour', tourId: id,
        details: { departureDate: selectedDate, persons, specialRequests: '' },
        contactName: contact.name, contactEmail: contact.email, contactPhone: contact.phone,
        subtotal: totalPrice, tax: 0, total: totalPrice,
      })
      toast.success('Booking tour berhasil!')
      navigate(`/booking/confirm/${res.data.id}`)
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Gagal booking')
    } finally { setSubmitting(false) }
  }

  if (isLoading) return <div className="flex justify-center py-32"><Loader2 className="animate-spin text-blue-600" size={40} /></div>
  if (!tour) return <div className="text-center py-32 text-gray-500">Paket tour tidak ditemukan</div>

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="text-sm text-blue-600 hover:underline mb-6">← Kembali</button>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="card p-6">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="badge bg-blue-100 text-blue-700 capitalize">{tour.type}</span>
              {tour.isFeatured && <span className="badge bg-yellow-100 text-yellow-700">⭐ Featured</span>}
              {tour.difficulty && <span className="badge bg-gray-100 text-gray-600">{tour.difficulty}</span>}
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900 mb-2">{tour.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
              <span className="flex items-center gap-1"><Map size={14} />{tour.destination}, {tour.country}</span>
              <span className="flex items-center gap-1"><Clock size={14} />{tour.durationDays} hari / {tour.durationNights} malam</span>
              <span className="flex items-center gap-1"><Users size={14} />{tour.minPersons}–{tour.maxPersons} orang</span>
            </div>
            <p className="text-gray-600 leading-relaxed">{tour.description}</p>
          </div>

          {/* Includes / Excludes */}
          <div className="card p-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-bold text-gray-900 mb-3 text-green-700">✅ Sudah Termasuk</h3>
                <ul className="space-y-1.5">
                  {tour.includes?.map((item: string) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                      <Check size={14} className="text-green-500 mt-0.5 shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-3 text-red-600">❌ Tidak Termasuk</h3>
                <ul className="space-y-1.5">
                  {tour.excludes?.map((item: string) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                      <X size={14} className="text-red-400 mt-0.5 shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Itinerary */}
          {tour.itinerary?.length > 0 && (
            <div className="card p-6">
              <h3 className="font-bold text-gray-900 text-lg mb-4">Itinerary Perjalanan</h3>
              <div className="space-y-2">
                {tour.itinerary.map((day: any) => (
                  <div key={day.day} className="border border-gray-100 rounded-xl overflow-hidden">
                    <button
                      className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                      onClick={() => setOpenDay(openDay === day.day ? null : day.day)}
                    >
                      <span className="font-semibold text-gray-900">Hari {day.day}: {day.title}</span>
                      {openDay === day.day ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                    </button>
                    {openDay === day.day && (
                      <div className="px-4 pb-4 text-sm text-gray-600">
                        <p className="mb-2">{day.description}</p>
                        {day.meals?.length > 0 && <p className="text-xs text-gray-400">🍽 Makan: {day.meals.join(', ')}</p>}
                        {day.accommodation && <p className="text-xs text-gray-400">🏨 Menginap: {day.accommodation}</p>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contact */}
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-4">Data Kontak</h3>
            <div className="grid md:grid-cols-3 gap-4">
              {[['NAMA', 'name', 'text'], ['EMAIL', 'email', 'email'], ['NO. HP', 'phone', 'tel']].map(([l, k, t]) => (
                <div key={k}>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">{l}</label>
                  <input type={t} className="input" value={(contact as any)[k]}
                    onChange={e => setContact({ ...contact, [k]: e.target.value })} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div>
          <div className="card p-6 sticky top-24 space-y-4">
            <h3 className="font-bold text-gray-900">Pesan Paket Ini</h3>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">TANGGAL KEBERANGKATAN</label>
              {tour.departureDates?.length > 0 ? (
                <select className="input" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}>
                  <option value="">Pilih tanggal</option>
                  {tour.departureDates.map((d: string) => (
                    <option key={d} value={d}>{new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</option>
                  ))}
                </select>
              ) : (
                <input type="date" className="input" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
              )}
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">JUMLAH ORANG</label>
              <input type="number" min={tour.minPersons} max={tour.maxPersons} className="input"
                value={persons} onChange={e => setPersons(+e.target.value)} />
            </div>
            <div className="p-3 bg-gray-50 rounded-xl text-sm space-y-1.5">
              <div className="flex justify-between text-gray-600">
                <span>{formatCurrency(tour.pricePerPerson)} × {persons} orang</span>
                <span>{formatCurrency(totalPrice)}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-2">
                <span>Total</span>
                <span className="text-blue-600 text-lg">{formatCurrency(totalPrice)}</span>
              </div>
            </div>
            <button onClick={handleBook} disabled={submitting} className="btn-primary w-full justify-center py-3 text-base">
              {submitting ? <Loader2 className="animate-spin" size={18} /> : <>Pesan Sekarang <ChevronRight size={18} /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
