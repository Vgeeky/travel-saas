import { useState } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Plane, Clock, Users, ChevronRight, Loader2, Check, AlertCircle } from 'lucide-react'
import { flightsApi, bookingsApi } from '../../api'
import { formatCurrency, formatDate, formatTime, formatDuration } from '../../utils/format'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'

export default function FlightDetailPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const passengers = parseInt(searchParams.get('passengers') || '1')
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()

  const [passengerForms, setPassengerForms] = useState(
    Array.from({ length: passengers }, () => ({
      firstName: '', lastName: '', idNumber: '', birthDate: '', type: 'adult',
    }))
  )
  const [contact, setContact] = useState({ name: '', email: '', phone: '' })
  const [submitting, setSubmitting] = useState(false)

  const { data: flight, isLoading } = useQuery({
    queryKey: ['flight', id],
    queryFn: () => flightsApi.findOne(id!).then(r => r.data),
    enabled: !!id,
  })

  const handleBook = async () => {
    if (!isAuthenticated) { navigate('/login'); return }
    if (!contact.name || !contact.email || !contact.phone) {
      toast.error('Lengkapi data kontak'); return
    }
    for (const p of passengerForms) {
      if (!p.firstName || !p.lastName || !p.idNumber) {
        toast.error('Lengkapi data semua penumpang'); return
      }
    }
    setSubmitting(true)
    try {
      const price = (parseFloat(flight.basePrice) + parseFloat(flight.tax || 0))
      const total = price * passengers
      const res = await bookingsApi.create({
        type: 'flight', flightId: id,
        details: { passengers: passengerForms },
        contactName: contact.name, contactEmail: contact.email, contactPhone: contact.phone,
        subtotal: price * passengers, tax: 0, total,
      })
      toast.success('Booking berhasil!')
      navigate(`/booking/confirm/${res.data.id}`)
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Gagal booking')
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) return (
    <div className="flex justify-center items-center py-32">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  )
  if (!flight) return <div className="text-center py-32 text-gray-500">Penerbangan tidak ditemukan</div>

  const totalPrice = (parseFloat(flight.basePrice) + parseFloat(flight.tax || 0)) * passengers
  const dept = new Date(flight.departureTime)
  const arr = new Date(flight.arrivalTime)

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="text-sm text-blue-600 hover:underline mb-6 flex items-center gap-1">
        ← Kembali ke hasil pencarian
      </button>
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Flight info + Passenger forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Flight summary card */}
          <div className="card p-6">
            <h2 className="font-bold text-lg text-gray-900 mb-5 flex items-center gap-2">
              <Plane size={20} className="text-blue-600" /> Detail Penerbangan
            </h2>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-3xl font-extrabold text-gray-900">{formatTime(dept)}</div>
                <div className="font-bold text-gray-700 mt-1">{flight.originCode}</div>
                <div className="text-sm text-gray-400">{flight.originCity}</div>
                <div className="text-xs text-gray-400 mt-1">{formatDate(dept)}</div>
              </div>
              <div className="flex-1 flex flex-col items-center">
                <div className="text-sm text-gray-400 mb-2">{formatDuration(dept, arr)}</div>
                <div className="w-full flex items-center gap-2">
                  <div className="h-px flex-1 bg-gray-200" />
                  {flight.transitCity
                    ? <span className="text-xs text-orange-500 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full">{flight.transitCity}</span>
                    : <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Langsung</span>
                  }
                  <div className="h-px flex-1 bg-gray-200" />
                </div>
                <Plane size={14} className="text-blue-400 mt-2" />
              </div>
              <div className="text-center">
                <div className="text-3xl font-extrabold text-gray-900">{formatTime(arr)}</div>
                <div className="font-bold text-gray-700 mt-1">{flight.destinationCode}</div>
                <div className="text-sm text-gray-400">{flight.destinationCity}</div>
                <div className="text-xs text-gray-400 mt-1">{formatDate(arr)}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 mt-5 pt-5 border-t border-gray-100">
              <InfoBadge label="Maskapai" value={`${flight.airline} • ${flight.flightNumber}`} />
              <InfoBadge label="Kelas" value={flight.class === 'economy' ? 'Ekonomi' : flight.class === 'business' ? 'Bisnis' : 'First Class'} />
              {flight.amenities?.baggage && <InfoBadge label="Bagasi" value={flight.amenities.baggage} />}
              {flight.amenities?.meal && <InfoBadge label="Makanan" value={flight.amenities.meal} />}
              {flight.aircraftType && <InfoBadge label="Pesawat" value={flight.aircraftType} />}
            </div>
          </div>

          {/* Passenger forms */}
          {passengerForms.map((p, i) => (
            <div key={i} className="card p-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Users size={18} className="text-blue-600" />
                Penumpang {i + 1}
                <span className="badge bg-blue-50 text-blue-600 ml-1">
                  {passengers > 1 ? `${i + 1}/${passengers}` : ''}
                </span>
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">NAMA DEPAN</label>
                  <input className="input" placeholder="Sesuai KTP/Paspor" value={p.firstName}
                    onChange={e => { const arr = [...passengerForms]; arr[i].firstName = e.target.value; setPassengerForms(arr) }} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">NAMA BELAKANG</label>
                  <input className="input" placeholder="Sesuai KTP/Paspor" value={p.lastName}
                    onChange={e => { const arr = [...passengerForms]; arr[i].lastName = e.target.value; setPassengerForms(arr) }} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">NO. KTP / PASPOR</label>
                  <input className="input" placeholder="Nomor identitas" value={p.idNumber}
                    onChange={e => { const arr = [...passengerForms]; arr[i].idNumber = e.target.value; setPassengerForms(arr) }} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">TANGGAL LAHIR</label>
                  <input type="date" className="input" value={p.birthDate}
                    onChange={e => { const arr = [...passengerForms]; arr[i].birthDate = e.target.value; setPassengerForms(arr) }} />
                </div>
              </div>
            </div>
          ))}

          {/* Contact info */}
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-4">Data Kontak</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">NAMA LENGKAP</label>
                <input className="input" value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">EMAIL</label>
                <input type="email" className="input" value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">NO. HP</label>
                <input className="input" value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Price summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h3 className="font-bold text-gray-900 mb-5">Ringkasan Harga</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Harga tiket ({passengers} penumpang)</span>
                <span>{formatCurrency(parseFloat(flight.basePrice) * passengers)}</span>
              </div>
              {flight.tax > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Pajak & Biaya</span>
                  <span>{formatCurrency(parseFloat(flight.tax) * passengers)}</span>
                </div>
              )}
              <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-gray-900 text-base">
                <span>Total</span>
                <span className="text-blue-600 text-xl">{formatCurrency(totalPrice)}</span>
              </div>
            </div>
            <button onClick={handleBook} disabled={submitting}
              className="btn-primary w-full mt-6 justify-center text-base py-3">
              {submitting ? <Loader2 className="animate-spin" size={18} /> : <>
                Pesan Sekarang <ChevronRight size={18} />
              </>}
            </button>
            <div className="mt-4 space-y-2">
              {['Pembayaran aman & terenkripsi', 'E-ticket langsung via email', 'Gratis batal dalam 24 jam'].map(t => (
                <div key={t} className="flex items-center gap-2 text-xs text-gray-500">
                  <Check size={12} className="text-green-500 shrink-0" /> {t}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-lg px-3 py-1.5 text-xs">
      <span className="text-gray-400">{label}: </span>
      <span className="font-semibold text-gray-700">{value}</span>
    </div>
  )
}
