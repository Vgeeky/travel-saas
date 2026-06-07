import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit2, Trash2, Loader2, X, Hotel, Star } from 'lucide-react'
import { hotelsApi } from '../../api'
import { formatCurrency } from '../../utils/format'
import toast from 'react-hot-toast'

const EMPTY = {
  name: '', city: '', country: 'Indonesia', address: '', description: '',
  starRating: 3, checkInTime: '14:00', checkOutTime: '12:00',
  amenities: ['WiFi', 'AC', 'Kolam Renang'],
  rooms: [{ type: 'Standard', description: 'Kamar standar', basePrice: 500000, maxOccupancy: 2, availableRooms: 10, amenities: ['AC', 'TV'] }],
}

export default function AdminHotelsPage() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<any>(EMPTY)
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-hotels', page],
    queryFn: () => hotelsApi.search({ page, limit: 15 }).then(r => r.data),
  })

  const saveMut = useMutation({
    mutationFn: (d: any) => editId ? hotelsApi.update(editId, d) : hotelsApi.create(d),
    onSuccess: () => {
      toast.success(editId ? 'Hotel diperbarui' : 'Hotel ditambahkan')
      qc.invalidateQueries({ queryKey: ['admin-hotels'] })
      setShowModal(false); setEditId(null); setForm(EMPTY)
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Gagal'),
  })

  const deleteMut = useMutation({
    mutationFn: (id: string) => hotelsApi.delete(id),
    onSuccess: () => { toast.success('Dihapus'); qc.invalidateQueries({ queryKey: ['admin-hotels'] }) },
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Hotel</h1>
          <p className="text-gray-500 text-sm">Kelola data hotel</p>
        </div>
        <button onClick={() => { setForm(EMPTY); setEditId(null); setShowModal(true) }} className="btn-primary">
          <Plus size={18} /> Tambah Hotel
        </button>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Nama Hotel', 'Lokasi', 'Bintang', 'Kamar', 'Harga Mulai', 'Aksi'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data?.data?.map((h: any) => {
                  const minPrice = h.rooms?.length ? Math.min(...h.rooms.map((r: any) => r.basePrice)) : 0
                  return (
                    <tr key={h.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="font-semibold">{h.name}</div>
                        <div className="text-xs text-gray-400">{h.address}</div>
                      </td>
                      <td className="py-3 px-4">{h.city}, {h.country}</td>
                      <td className="py-3 px-4">
                        <div className="flex">
                          {Array.from({ length: h.starRating || 3 }).map((_,i) => (
                            <Star key={i} size={12} className="text-yellow-400 fill-yellow-400" />
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">{h.rooms?.length || 0} tipe</td>
                      <td className="py-3 px-4 font-semibold">{minPrice > 0 ? formatCurrency(minPrice) : '-'}</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button onClick={() => { setForm(h); setEditId(h.id); setShowModal(true) }}
                            className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg"><Edit2 size={15} /></button>
                          <button onClick={() => { if(confirm('Hapus hotel ini?')) deleteMut.mutate(h.id) }}
                            className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">Total: {data?.total} hotel</span>
              <div className="flex gap-2">
                <button disabled={page===1} onClick={() => setPage(p=>p-1)} className="btn-secondary text-xs py-1.5 px-3">← Prev</button>
                <button disabled={page*15>=(data?.total||0)} onClick={() => setPage(p=>p+1)} className="btn-secondary text-xs py-1.5 px-3">Next →</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="font-bold text-xl">{editId ? 'Edit' : 'Tambah'} Hotel</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-xl"><X size={18} /></button>
            </div>
            <div className="p-6 grid grid-cols-2 gap-4">
              {[
                ['Nama Hotel', 'name', 'Nama hotel'],
                ['Kota', 'city', 'Jakarta'],
                ['Negara', 'country', 'Indonesia'],
                ['Alamat', 'address', 'Jl. ...'],
              ].map(([l, k, p]) => (
                <div key={k} className={k === 'address' ? 'col-span-2' : ''}>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">{l}</label>
                  <input className="input" placeholder={p} value={form[k] || ''}
                    onChange={e => setForm({...form, [k]: e.target.value})} />
                </div>
              ))}
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">BINTANG</label>
                <select className="input" value={form.starRating} onChange={e => setForm({...form, starRating: +e.target.value})}>
                  {[1,2,3,4,5].map(s => <option key={s} value={s}>{s} Bintang</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">CHECK-IN</label>
                <input type="time" className="input" value={form.checkInTime}
                  onChange={e => setForm({...form, checkInTime: e.target.value})} />
              </div>
              <div className="col-span-2">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">DESKRIPSI</label>
                <textarea className="input min-h-[80px]" value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})} />
              </div>
            </div>
            <div className="flex gap-3 p-6 pt-0">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Batal</button>
              <button onClick={() => saveMut.mutate(form)} disabled={saveMut.isPending} className="btn-primary flex-1 justify-center">
                {saveMut.isPending ? <Loader2 className="animate-spin" size={18} /> : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
