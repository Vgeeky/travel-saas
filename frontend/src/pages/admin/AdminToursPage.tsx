import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit2, Trash2, Loader2, X, Clock, Users } from 'lucide-react'
import { toursApi } from '../../api'
import { formatCurrency } from '../../utils/format'
import toast from 'react-hot-toast'

const EMPTY_TOUR = {
  name: '', destination: '', country: 'Indonesia', type: 'domestic',
  durationDays: 3, durationNights: 2, pricePerPerson: 0, minPersons: 2,
  maxPersons: 20, availableSlots: 20, shortDescription: '', description: '',
  includes: [], excludes: [], departureDates: [], isFeatured: false, tags: [],
  itinerary: [],
}

export default function AdminToursPage() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<any>(EMPTY_TOUR)
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-tours', page],
    queryFn: () => toursApi.search({ page, limit: 15 }).then(r => r.data),
  })

  const saveMut = useMutation({
    mutationFn: (d: any) => editId ? toursApi.update(editId, d) : toursApi.create(d),
    onSuccess: () => {
      toast.success(editId ? 'Tour diperbarui' : 'Tour ditambahkan')
      qc.invalidateQueries({ queryKey: ['admin-tours'] })
      setShowModal(false); setEditId(null); setForm(EMPTY_TOUR)
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Gagal'),
  })

  const deleteMut = useMutation({
    mutationFn: (id: string) => toursApi.delete(id),
    onSuccess: () => { toast.success('Dihapus'); qc.invalidateQueries({ queryKey: ['admin-tours'] }) },
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Paket Tour</h1>
          <p className="text-gray-500 text-sm">Kelola paket wisata</p>
        </div>
        <button onClick={() => { setForm(EMPTY_TOUR); setEditId(null); setShowModal(true) }} className="btn-primary">
          <Plus size={18} /> Tambah Tour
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
                  {['Nama Paket', 'Destinasi', 'Durasi', 'Harga/Orang', 'Slot', 'Featured', 'Aksi'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data?.data?.map((t: any) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="font-semibold">{t.name}</div>
                      <div className="text-xs text-gray-400 capitalize">{t.type}</div>
                    </td>
                    <td className="py-3 px-4">{t.destination}, {t.country}</td>
                    <td className="py-3 px-4">
                      <span className="flex items-center gap-1"><Clock size={12} />{t.durationDays}H/{t.durationNights}M</span>
                    </td>
                    <td className="py-3 px-4 font-semibold">{formatCurrency(t.pricePerPerson)}</td>
                    <td className="py-3 px-4">
                      <span className="flex items-center gap-1"><Users size={12} />{t.availableSlots}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`badge text-xs ${t.isFeatured ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>
                        {t.isFeatured ? '⭐ Ya' : 'Tidak'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button onClick={() => { setForm(t); setEditId(t.id); setShowModal(true) }}
                          className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg"><Edit2 size={15} /></button>
                        <button onClick={() => { if(confirm('Hapus paket ini?')) deleteMut.mutate(t.id) }}
                          className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">Total: {data?.total} paket</span>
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
              <h2 className="font-bold text-xl">{editId ? 'Edit' : 'Tambah'} Paket Tour</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-xl"><X size={18} /></button>
            </div>
            <div className="p-6 grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">NAMA PAKET</label>
                <input className="input" placeholder="Paket Wisata Bali 3H2M" value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">DESTINASI</label>
                <input className="input" placeholder="Bali" value={form.destination}
                  onChange={e => setForm({...form, destination: e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">NEGARA</label>
                <input className="input" value={form.country} onChange={e => setForm({...form, country: e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">TIPE</label>
                <select className="input" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                  <option value="domestic">Domestik</option>
                  <option value="international">Internasional</option>
                  <option value="adventure">Petualangan</option>
                  <option value="beach">Pantai</option>
                  <option value="cultural">Budaya</option>
                  <option value="city">City Tour</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">DURASI (HARI)</label>
                <input type="number" min={1} className="input" value={form.durationDays}
                  onChange={e => setForm({...form, durationDays: +e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">HARGA/ORANG (Rp)</label>
                <input type="number" min={0} className="input" value={form.pricePerPerson}
                  onChange={e => setForm({...form, pricePerPerson: +e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">SLOT TERSEDIA</label>
                <input type="number" min={0} className="input" value={form.availableSlots}
                  onChange={e => setForm({...form, availableSlots: +e.target.value})} />
              </div>
              <div className="col-span-2">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">DESKRIPSI SINGKAT</label>
                <textarea className="input min-h-[70px]" value={form.shortDescription}
                  onChange={e => setForm({...form, shortDescription: e.target.value})} />
              </div>
              <div className="col-span-2 flex items-center gap-3">
                <input type="checkbox" id="feat" checked={form.isFeatured}
                  onChange={e => setForm({...form, isFeatured: e.target.checked})} className="w-4 h-4" />
                <label htmlFor="feat" className="text-sm font-medium text-gray-700">Tampilkan sebagai Featured</label>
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
