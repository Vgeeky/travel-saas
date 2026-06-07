import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Plane, Clock, ArrowRight, Filter, ChevronDown, Loader2, AlertCircle } from 'lucide-react'
import { flightsApi } from '../../api'
import { formatCurrency, formatDuration, formatTime } from '../../utils/format'

export default function FlightsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [filters, setFilters] = useState({
    origin: searchParams.get('origin') || '',
    destination: searchParams.get('destination') || '',
    departureDate: searchParams.get('date') || '',
    passengers: searchParams.get('passengers') || '1',
    class: searchParams.get('class') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  })
  const [showFilters, setShowFilters] = useState(false)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['flights', filters],
    queryFn: () => flightsApi.search({ ...filters, limit: 30 }).then(r => r.data),
    enabled: true,
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    refetch()
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Search bar */}
      <div className="card p-5 mb-6">
        <form onSubmit={handleSearch} className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">DARI</label>
            <input className="input" placeholder="Kota / Kode" value={filters.origin}
              onChange={e => setFilters({ ...filters, origin: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">KE</label>
            <input className="input" placeholder="Kota / Kode" value={filters.destination}
              onChange={e => setFilters({ ...filters, destination: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">TANGGAL</label>
            <input type="date" className="input" value={filters.departureDate}
              onChange={e => setFilters({ ...filters, departureDate: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">PENUMPANG</label>
            <input type="number" min={1} max={9} className="input" value={filters.passengers}
              onChange={e => setFilters({ ...filters, passengers: e.target.value })} />
          </div>
          <div className="flex items-end gap-2">
            <button type="submit" className="btn-primary flex-1">Cari</button>
            <button type="button" onClick={() => setShowFilters(!showFilters)}
              className="btn-secondary px-3">
              <Filter size={16} />
            </button>
          </div>
        </form>
        {showFilters && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100">
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">KELAS</label>
              <select className="input" value={filters.class}
                onChange={e => setFilters({ ...filters, class: e.target.value })}>
                <option value="">Semua Kelas</option>
                <option value="economy">Ekonomi</option>
                <option value="business">Bisnis</option>
                <option value="first">First Class</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">HARGA MAKS</label>
              <input type="number" className="input" placeholder="Rp. Maksimal" value={filters.maxPrice}
                onChange={e => setFilters({ ...filters, maxPrice: e.target.value })} />
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {isLoading && (
        <div className="flex justify-center items-center py-24">
          <Loader2 className="animate-spin text-blue-600" size={40} />
        </div>
      )}
      {isError && (
        <div className="text-center py-24">
          <AlertCircle className="mx-auto text-red-400 mb-3" size={40} />
          <p className="text-gray-500">Gagal memuat data. Coba lagi.</p>
        </div>
      )}
      {!isLoading && !isError && (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              <strong className="text-gray-900">{data?.total || 0}</strong> penerbangan ditemukan
            </p>
          </div>
          {data?.data?.length === 0 ? (
            <div className="text-center py-24 card">
              <Plane className="mx-auto text-gray-300 mb-4" size={56} />
              <h3 className="font-semibold text-gray-600 text-lg">Tidak Ada Penerbangan</h3>
              <p className="text-gray-400 text-sm mt-2">Coba ubah tanggal atau rute pencarian.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {data?.data?.map((flight: any) => (
                <FlightCard key={flight.id} flight={flight} passengers={+filters.passengers}
                  onClick={() => navigate(`/flights/${flight.id}?passengers=${filters.passengers}`)} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function FlightCard({ flight, passengers, onClick }: { flight: any; passengers: number; onClick: () => void }) {
  const deptTime = new Date(flight.departureTime)
  const arrTime = new Date(flight.arrivalTime)
  const durationMs = arrTime.getTime() - deptTime.getTime()
  const hours = Math.floor(durationMs / 3600000)
  const mins = Math.floor((durationMs % 3600000) / 60000)
  const totalPrice = (parseFloat(flight.basePrice) + parseFloat(flight.tax || 0)) * passengers

  return (
    <div className="card p-5 hover:shadow-md transition-all cursor-pointer border hover:border-blue-200 group"
      onClick={onClick}>
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        {/* Airline */}
        <div className="flex items-center gap-3 md:w-36 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <Plane size={18} className="text-blue-600" />
          </div>
          <div>
            <div className="font-semibold text-sm text-gray-900">{flight.airline}</div>
            <div className="text-xs text-gray-400">{flight.flightNumber}</div>
          </div>
        </div>

        {/* Route */}
        <div className="flex-1 flex items-center gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{deptTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
            <div className="text-sm font-semibold text-gray-700">{flight.originCode}</div>
            <div className="text-xs text-gray-400">{flight.originCity}</div>
          </div>
          <div className="flex-1 flex flex-col items-center">
            <div className="text-xs text-gray-400 mb-1">{hours}j {mins}m</div>
            <div className="w-full flex items-center gap-1">
              <div className="h-px flex-1 bg-gray-200" />
              {flight.transitCity ? (
                <div className="text-xs text-orange-500 font-medium px-2 py-0.5 bg-orange-50 rounded-full border border-orange-200">
                  {flight.transitCity}
                </div>
              ) : (
                <div className="text-xs text-green-600 font-medium px-2 py-0.5 bg-green-50 rounded-full">Langsung</div>
              )}
              <div className="h-px flex-1 bg-gray-200" />
            </div>
            <Plane size={14} className="text-blue-400 mt-1" />
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{arrTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
            <div className="text-sm font-semibold text-gray-700">{flight.destinationCode}</div>
            <div className="text-xs text-gray-400">{flight.destinationCity}</div>
          </div>
        </div>

        {/* Class & Seats */}
        <div className="md:w-24 text-center shrink-0">
          <div className="badge bg-blue-50 text-blue-700 mb-1 capitalize">{flight.class}</div>
          <div className="text-xs text-gray-400">{flight.availableSeats} kursi</div>
        </div>

        {/* Price + CTA */}
        <div className="md:text-right shrink-0 md:w-40">
          <div className="text-xs text-gray-400 mb-0.5">{passengers} penumpang</div>
          <div className="text-2xl font-extrabold text-blue-600">{formatCurrency(totalPrice)}</div>
          <button className="mt-2 w-full btn-primary text-sm py-2 group-hover:bg-blue-700">
            Pilih <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Amenities */}
      {flight.amenities && Object.keys(flight.amenities).length > 0 && (
        <div className="flex gap-3 mt-3 pt-3 border-t border-gray-100">
          {flight.amenities.baggage && <span className="text-xs text-gray-500">🧳 {flight.amenities.baggage}</span>}
          {flight.amenities.meal && <span className="text-xs text-gray-500">🍱 {flight.amenities.meal}</span>}
          {flight.amenities.wifi && <span className="text-xs text-gray-500">📶 WiFi</span>}
        </div>
      )}
    </div>
  )
}
