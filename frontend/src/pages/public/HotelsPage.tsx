import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Hotel, Star, MapPin, Search, Loader2, ArrowRight } from 'lucide-react'
import { hotelsApi } from '../../api'
import { formatCurrency } from '../../utils/format'

export default function HotelsPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [filters, setFilters] = useState({
    city: searchParams.get('city') || '',
    checkIn: searchParams.get('checkIn') || '',
    checkOut: searchParams.get('checkOut') || '',
    guests: searchParams.get('guests') || '2',
    stars: '',
  })

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['hotels', filters],
    queryFn: () => hotelsApi.search(filters).then(r => r.data),
  })

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); refetch() }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Search */}
      <div className="card p-5 mb-6">
        <form onSubmit={handleSearch} className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="col-span-2 md:col-span-1">
            <label className="text-xs font-semibold text-gray-500 mb-1 block">KOTA</label>
            <input className="input" placeholder="Bali, Jakarta..." value={filters.city}
              onChange={e => setFilters({ ...filters, city: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">CHECK-IN</label>
            <input type="date" className="input" value={filters.checkIn}
              onChange={e => setFilters({ ...filters, checkIn: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">CHECK-OUT</label>
            <input type="date" className="input" value={filters.checkOut}
              onChange={e => setFilters({ ...filters, checkOut: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">TAMU</label>
            <input type="number" min={1} className="input" value={filters.guests}
              onChange={e => setFilters({ ...filters, guests: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">BINTANG</label>
            <div className="flex gap-2">
              <select className="input" value={filters.stars} onChange={e => setFilters({ ...filters, stars: e.target.value })}>
                <option value="">Semua</option>
                {[3,4,5].map(s => <option key={s} value={s}>{s}★+</option>)}
              </select>
              <button type="submit" className="btn-primary px-3 shrink-0"><Search size={16} /></button>
            </div>
          </div>
        </form>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-24"><Loader2 className="animate-spin text-blue-600" size={40} /></div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4"><strong className="text-gray-900">{data?.total || 0}</strong> hotel ditemukan</p>
          {!data?.data?.length ? (
            <div className="text-center py-24 card">
              <Hotel className="mx-auto text-gray-300 mb-4" size={56} />
              <h3 className="font-semibold text-gray-600 text-lg">Tidak Ada Hotel</h3>
              <p className="text-gray-400 text-sm mt-2">Coba kota atau tanggal lain.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.data.map((hotel: any) => (
                <HotelCard key={hotel.id} hotel={hotel} onClick={() => navigate(`/hotels/${hotel.id}`)} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function HotelCard({ hotel, onClick }: { hotel: any; onClick: () => void }) {
  const minPrice = hotel.rooms?.length
    ? Math.min(...hotel.rooms.map((r: any) => r.basePrice))
    : 0

  return (
    <div className="card overflow-hidden hover:shadow-lg transition-all cursor-pointer group" onClick={onClick}>
      <div className="h-48 bg-gradient-to-br from-blue-100 to-indigo-200 relative overflow-hidden">
        {hotel.thumbnail ? (
          <img src={hotel.thumbnail} alt={hotel.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Hotel size={48} className="text-blue-300" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <div className="flex">
            {Array.from({ length: hotel.starRating || 3 }).map((_, i) => (
              <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
            ))}
          </div>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1">{hotel.name}</h3>
        <div className="flex items-center gap-1 text-sm text-gray-500 mb-3">
          <MapPin size={13} /> {hotel.city}, {hotel.country}
        </div>
        {hotel.amenities?.slice(0, 4).map((a: string) => (
          <span key={a} className="text-xs bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 mr-1 mb-1 inline-block">{a}</span>
        ))}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <div>
            {hotel.reviewScore > 0 && (
              <div className="flex items-center gap-1">
                <span className="bg-blue-600 text-white text-xs font-bold px-1.5 py-0.5 rounded">{hotel.reviewScore}</span>
                <span className="text-xs text-gray-500">({hotel.reviewCount} ulasan)</span>
              </div>
            )}
          </div>
          <div className="text-right">
            {minPrice > 0 && (
              <>
                <div className="text-xs text-gray-400">Mulai dari</div>
                <div className="font-extrabold text-blue-600 text-lg">{formatCurrency(minPrice)}</div>
                <div className="text-xs text-gray-400">/malam</div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
