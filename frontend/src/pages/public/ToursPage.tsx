import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Map, Clock, Users, Search, Loader2, Star, ArrowRight } from 'lucide-react'
import { toursApi } from '../../api'
import { formatCurrency } from '../../utils/format'

export default function ToursPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [filters, setFilters] = useState({
    destination: searchParams.get('destination') || '',
    type: '', maxPrice: '', persons: searchParams.get('persons') || '2',
  })

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['tours', filters],
    queryFn: () => toursApi.search(filters).then(r => r.data),
  })

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="card p-5 mb-6">
        <form onSubmit={e => { e.preventDefault(); refetch() }} className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="col-span-2 md:col-span-1">
            <label className="text-xs font-semibold text-gray-500 mb-1 block">DESTINASI</label>
            <input className="input" placeholder="Bali, Raja Ampat..." value={filters.destination}
              onChange={e => setFilters({ ...filters, destination: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">TIPE WISATA</label>
            <select className="input" value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
              <option value="">Semua</option>
              <option value="domestic">Domestik</option>
              <option value="international">Internasional</option>
              <option value="adventure">Petualangan</option>
              <option value="beach">Pantai</option>
              <option value="cultural">Budaya</option>
              <option value="city">City Tour</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">HARGA MAKS</label>
            <input type="number" className="input" placeholder="Rp. Maks" value={filters.maxPrice}
              onChange={e => setFilters({ ...filters, maxPrice: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">JUMLAH ORANG</label>
            <div className="flex gap-2">
              <input type="number" min={1} className="input" value={filters.persons}
                onChange={e => setFilters({ ...filters, persons: e.target.value })} />
              <button type="submit" className="btn-primary px-3 shrink-0"><Search size={16} /></button>
            </div>
          </div>
        </form>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-24"><Loader2 className="animate-spin text-blue-600" size={40} /></div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-6"><strong className="text-gray-900">{data?.total || 0}</strong> paket wisata ditemukan</p>
          {!data?.data?.length ? (
            <div className="text-center py-24 card">
              <Map className="mx-auto text-gray-300 mb-4" size={56} />
              <h3 className="font-semibold text-gray-600 text-lg">Paket Wisata Tidak Ditemukan</h3>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.data.map((tour: any) => (
                <TourCard key={tour.id} tour={tour} onClick={() => navigate(`/tours/${tour.id}`)} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function TourCard({ tour, onClick }: { tour: any; onClick: () => void }) {
  const typeColors: Record<string, string> = {
    domestic: 'bg-green-100 text-green-700',
    international: 'bg-blue-100 text-blue-700',
    adventure: 'bg-orange-100 text-orange-700',
    beach: 'bg-cyan-100 text-cyan-700',
    cultural: 'bg-purple-100 text-purple-700',
    city: 'bg-gray-100 text-gray-700',
  }
  return (
    <div className="card overflow-hidden hover:shadow-lg transition-all cursor-pointer group" onClick={onClick}>
      <div className="h-52 bg-gradient-to-br from-teal-100 to-blue-200 relative overflow-hidden">
        {tour.thumbnail
          ? <img src={tour.thumbnail} alt={tour.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="flex items-center justify-center h-full"><Map size={48} className="text-teal-300" /></div>}
        {tour.isFeatured && (
          <div className="absolute top-3 right-3 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full">
            ⭐ Featured
          </div>
        )}
        <div className={`absolute top-3 left-3 badge text-xs font-semibold ${typeColors[tour.type] || 'bg-gray-100 text-gray-700'}`}>
          {tour.type}
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1">{tour.name}</h3>
        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{tour.shortDescription || tour.description}</p>
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <span className="flex items-center gap-1"><Clock size={14} />{tour.durationDays}H/{tour.durationNights}M</span>
          <span className="flex items-center gap-1"><Users size={14} />Min {tour.minPersons} orang</span>
        </div>
        {tour.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {tour.tags.slice(0,3).map((t: string) => (
              <span key={t} className="text-xs bg-gray-100 text-gray-600 rounded-full px-2 py-0.5">{t}</span>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div>
            <div className="text-xs text-gray-400">Mulai dari</div>
            <div className="text-xl font-extrabold text-blue-600">{formatCurrency(tour.pricePerPerson)}</div>
            <div className="text-xs text-gray-400">/orang</div>
          </div>
          <button className="btn-primary text-sm py-2 px-4">
            Lihat <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
