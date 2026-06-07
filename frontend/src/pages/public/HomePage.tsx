import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plane, Hotel, Map, Search, Star, ArrowRight, Shield, Clock, Headphones } from 'lucide-react'
import { useTenantStore } from '../../store/tenantStore'

type Tab = 'flights' | 'hotels' | 'tours'

export default function HomePage() {
  const [tab, setTab] = useState<Tab>('flights')
  const { tenant } = useTenantStore()
  const navigate = useNavigate()
  const brandName = tenant?.name || 'TravelSaaS'

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('/hero-bg.jpg')] bg-cover bg-center opacity-10" />
        <div className="absolute inset-0">
          <div className="absolute top-10 left-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 py-20 lg:py-28">
          <div className="text-center mb-10">
            <p className="text-blue-200 font-medium mb-3 tracking-wide uppercase text-sm">✈ Platform Travel Terpercaya</p>
            <h1 className="text-4xl lg:text-6xl font-extrabold mb-5 leading-tight">
              Jelajahi Dunia<br />
              <span className="text-yellow-300">Bersama {brandName}</span>
            </h1>
            <p className="text-blue-100 text-lg max-w-xl mx-auto">
              Temukan tiket pesawat terbaik, hotel nyaman, dan paket wisata seru dengan harga terjangkau.
            </p>
          </div>

          {/* Search card */}
          <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-gray-100">
              {([
                { key: 'flights', icon: <Plane size={16} />, label: 'Penerbangan' },
                { key: 'hotels', icon: <Hotel size={16} />, label: 'Hotel' },
                { key: 'tours', icon: <Map size={16} />, label: 'Paket Tour' },
              ] as const).map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-all ${
                    tab === t.key
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {tab === 'flights' && <FlightSearchForm navigate={navigate} />}
              {tab === 'hotels' && <HotelSearchForm navigate={navigate} />}
              {tab === 'tours' && <TourSearchForm navigate={navigate} />}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-12 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { num: '500+', label: 'Rute Penerbangan' },
            { num: '1.200+', label: 'Pilihan Hotel' },
            { num: '300+', label: 'Paket Wisata' },
            { num: '50rb+', label: 'Pelanggan Puas' },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-3xl font-extrabold text-blue-600">{s.num}</div>
              <div className="text-gray-500 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 max-w-7xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">Kenapa Pilih Kami?</h2>
        <p className="text-gray-500 text-center mb-12">Kami memberikan pengalaman perjalanan terbaik untuk Anda</p>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: <Shield className="text-blue-600" size={32} />, title: 'Aman & Terpercaya', desc: 'Pembayaran aman dengan enkripsi SSL. Booking Anda terjamin 100%.' },
            { icon: <Clock className="text-green-600" size={32} />, title: 'Proses Cepat', desc: 'Booking selesai dalam hitungan menit. E-ticket langsung di email.' },
            { icon: <Headphones className="text-purple-600" size={32} />, title: 'Support 24/7', desc: 'Tim kami siap membantu Anda kapan saja, di mana saja.' },
          ].map((f) => (
            <div key={f.title} className="card p-8 text-center hover:shadow-md transition-shadow">
              <div className="flex justify-center mb-4">{f.icon}</div>
              <h3 className="font-bold text-gray-900 text-lg mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Destinasi Populer</h2>
              <p className="text-gray-500 mt-1">Temukan tempat wisata terfavorit</p>
            </div>
            <button onClick={() => navigate('/tours')} className="btn-outline text-sm hidden md:flex">
              Lihat Semua <ArrowRight size={16} />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {POPULAR_DESTINATIONS.map((dest) => (
              <div
                key={dest.name}
                onClick={() => navigate(`/tours?destination=${dest.name}`)}
                className="relative rounded-2xl overflow-hidden cursor-pointer group aspect-[3/4]"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${dest.gradient}`} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 p-4 text-white">
                  <div className="text-2xl mb-1">{dest.emoji}</div>
                  <div className="font-bold text-lg">{dest.name}</div>
                  <div className="text-xs text-gray-300">{dest.country}</div>
                </div>
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700 text-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl lg:text-4xl font-extrabold mb-4">Siap untuk Petualangan?</h2>
          <p className="text-blue-100 mb-8 text-lg">Daftar sekarang dan dapatkan penawaran eksklusif untuk perjalanan impian Anda.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => navigate('/register')} className="bg-white text-blue-600 font-bold px-8 py-3 rounded-xl hover:bg-blue-50 transition-colors">
              Daftar Gratis
            </button>
            <button onClick={() => navigate('/flights')} className="border-2 border-white text-white font-bold px-8 py-3 rounded-xl hover:bg-white/10 transition-colors flex items-center justify-center gap-2">
              Cari Tiket <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

function FlightSearchForm({ navigate }: { navigate: any }) {
  const [form, setForm] = useState({ origin: '', destination: '', date: '', passengers: 1 })
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const p = new URLSearchParams({ ...form, passengers: String(form.passengers) })
    navigate(`/flights?${p}`)
  }
  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div>
        <label className="text-xs font-semibold text-gray-500 mb-1 block">DARI</label>
        <input className="input" placeholder="Jakarta (CGK)" value={form.origin} onChange={e => setForm({ ...form, origin: e.target.value })} />
      </div>
      <div>
        <label className="text-xs font-semibold text-gray-500 mb-1 block">KE</label>
        <input className="input" placeholder="Bali (DPS)" value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} />
      </div>
      <div>
        <label className="text-xs font-semibold text-gray-500 mb-1 block">TANGGAL</label>
        <input type="date" className="input" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
      </div>
      <div>
        <label className="text-xs font-semibold text-gray-500 mb-1 block">PENUMPANG</label>
        <div className="flex gap-2">
          <input type="number" min={1} max={9} className="input" value={form.passengers} onChange={e => setForm({ ...form, passengers: +e.target.value })} />
          <button type="submit" className="btn-primary px-4 shrink-0"><Search size={18} /></button>
        </div>
      </div>
    </form>
  )
}

function HotelSearchForm({ navigate }: { navigate: any }) {
  const [form, setForm] = useState({ city: '', checkIn: '', checkOut: '', guests: 2 })
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const p = new URLSearchParams({ ...form, guests: String(form.guests) })
    navigate(`/hotels?${p}`)
  }
  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div className="col-span-2 md:col-span-1">
        <label className="text-xs font-semibold text-gray-500 mb-1 block">KOTA / DESTINASI</label>
        <input className="input" placeholder="Bali, Lombok, Yogyakarta..." value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
      </div>
      <div>
        <label className="text-xs font-semibold text-gray-500 mb-1 block">CHECK-IN</label>
        <input type="date" className="input" value={form.checkIn} onChange={e => setForm({ ...form, checkIn: e.target.value })} />
      </div>
      <div>
        <label className="text-xs font-semibold text-gray-500 mb-1 block">CHECK-OUT</label>
        <input type="date" className="input" value={form.checkOut} onChange={e => setForm({ ...form, checkOut: e.target.value })} />
      </div>
      <div>
        <label className="text-xs font-semibold text-gray-500 mb-1 block">TAMU</label>
        <div className="flex gap-2">
          <input type="number" min={1} className="input" value={form.guests} onChange={e => setForm({ ...form, guests: +e.target.value })} />
          <button type="submit" className="btn-primary px-4 shrink-0"><Search size={18} /></button>
        </div>
      </div>
    </form>
  )
}

function TourSearchForm({ navigate }: { navigate: any }) {
  const [form, setForm] = useState({ destination: '', persons: 2 })
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    navigate(`/tours?destination=${form.destination}&persons=${form.persons}`)
  }
  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-3 gap-3">
      <div className="col-span-2 md:col-span-2">
        <label className="text-xs font-semibold text-gray-500 mb-1 block">DESTINASI WISATA</label>
        <input className="input" placeholder="Bali, Raja Ampat, Labuan Bajo..." value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} />
      </div>
      <div>
        <label className="text-xs font-semibold text-gray-500 mb-1 block">JUMLAH ORANG</label>
        <div className="flex gap-2">
          <input type="number" min={1} className="input" value={form.persons} onChange={e => setForm({ ...form, persons: +e.target.value })} />
          <button type="submit" className="btn-primary px-4 shrink-0"><Search size={18} /></button>
        </div>
      </div>
    </form>
  )
}

const POPULAR_DESTINATIONS = [
  { name: 'Bali', country: 'Indonesia', emoji: '🌴', gradient: 'from-orange-400 to-pink-600' },
  { name: 'Lombok', country: 'Indonesia', emoji: '🏖', gradient: 'from-blue-400 to-cyan-600' },
  { name: 'Yogyakarta', country: 'Indonesia', emoji: '🏛', gradient: 'from-amber-400 to-orange-600' },
  { name: 'Raja Ampat', country: 'Indonesia', emoji: '🐠', gradient: 'from-teal-400 to-blue-600' },
  { name: 'Labuan Bajo', country: 'Indonesia', emoji: '🦎', gradient: 'from-green-400 to-teal-600' },
  { name: 'Manado', country: 'Indonesia', emoji: '🤿', gradient: 'from-blue-500 to-indigo-600' },
  { name: 'Singapore', country: 'Singapura', emoji: '🦁', gradient: 'from-red-400 to-rose-600' },
  { name: 'Bangkok', country: 'Thailand', emoji: '🛕', gradient: 'from-yellow-400 to-amber-600' },
]
