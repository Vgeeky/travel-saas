import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit2, Trash2, Loader2, X, Plane } from 'lucide-react'
import { flightsApi } from '../../api'
import { formatCurrency, formatTime, formatDate } from '../../utils/format'
import toast from 'react-hot-toast'

const EMPTY_FORM = {
  flightNumber: '', airline: '', originCode: '', originCity: '', originAirport: '',
  originCountry: 'Indonesia', destinationCode: '', destinationCity: '', destinationAirport: '',
  destinationCountry: 'Indonesia', departureTime: '', arrivalTime: '',
  class: 'economy', basePrice: 0, tax: 0, totalSeats: 180, availableSeats: 180,
  aircraftType: '', amenities: { baggage: '20kg', meal: 'Snack', wifi: false },
}

export default function AdminFlightsPage() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<any>(EMPTY_FORM)
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-flights', page],
    queryFn: () => flightsApi.search({ page, limit: 15 }).then(r => r.data),
  })

  const createMut = useMutation({
    mutationFn: (d: any) => editId ? flightsApi.update(editId, d) : flightsApi.create(d),
    onSuccess: () => {
      toast.success(editId ? 'Penerbangan diperbarui' : 'Penerbangan ditambahkan')
      qc.invalidateQueries({ queryKey: ['admin-flights'] })
      setShowModal(false); setEditId(null); setForm(EMPTY_FORM)
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Gagal'),
  })

  const deleteMut = useMutation({
    mutationFn: (id: string) => flightsApi.delete(id),
    onSuccess: () => { toast.success('Dihapus'); qc.invalidateQueries({ queryKey: ['admin-flights'] }) },
  })

  const openEdit = (f: any) => {
    setForm({
      ...f,
      departureTime: new Date(f.departureTime).toISOString().slice(0, 16),
      arrivalTime: new Date(f.arrivalTime).toISOString().slice(0, 16),
    })
    setEditId(f.id); setShowModal(true)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Penerbangan</h1>
          <p className="text-gray-500 text-sm">Kelola data penerbangan</p>
        </div>
        <button onClick={() => { setForm(EMPTY_FORM); setEditId(null); setShowModal(true) }} className="btn-primary">
          <Plus size={18} /> Tambah Penerbangan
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
                  {['No. Penerbangan', 'Rute', 'Jadwal', 'Kelas', 'Harga', 'Kursi', 'Aksi'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data?.data?.map((f: any) => (
                  <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold">{f.flightNumber}</div>
                      <div className="text-gray-400 text-xs">{f.airline}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{f.originCode}</span>
                        <Plane size={12} className="text-gray-300" />
                        <span className="font-bold">{f.destinationCode}</span>
                      </div>
                      <div className="text-xs text-gray-400">{f.originCity} → {f.destinationCity}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div>{formatDate(f.departureTime)}</div>
                      <div className="text-xs text-gray-400">{formatTime(f.departureTime)} – {formatTime(f.arrivalTime)}</div>
                    </td>
                    <td className="py-3 px-4 capitalize">{f.class}</td>
                    <td className="py-3 px-4 font-semibold">{formatCurrency(f.basePrice)}</td>
                    <td className="py-3 px-4">
                      <span className={`badge ${f.availableSeats > 20 ? 'bg-green-100 text-green-700' : f.availableSeats > 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                        {f.availableSeats}/{f.totalSeats}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(f)} className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg"><Edit2 size={15} /></button>
                        <button onClick={() => { if(confirm('Hapus penerbangan ini?')) deleteMut.mutate(f.id) }}
                          className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">Total: {data?.total} penerbangan</span>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => setPage(p => p-1)} className="btn-secondary text-xs py-1.5 px-3">← Prev</button>
                <button disabled={page * 15 >= (data?.total || 0)} onClick={() => setPage(p => p+1)} className="btn-secondary text-xs py-1.5 px-3">Next →</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-bold text-xl text-gray-900">{editId ? 'Edit' : 'Tambah'} Penerbangan</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-xl"><X size={18} /></button>
            </div>
            <div className="p-6 grid grid-cols-2 gap-4">
              <F label="No. Penerbangan" value={form.flightNumber} onChange={v => setForm({...form, flightNumber: v})} placeholder="GA-101" />
              <F label="Maskapai" value={form.airline} onChange={v => setForm({...form, airline: v})} placeholder="Garuda Indonesia" />
              <F label="Kode Asal" value={form.originCode} onChange={v => setForm({...form, originCode: v})} placeholder="CGK" />
              <F label="Kota Asal" value={form.originCity} onChange={v => setForm({...form, originCity: v})} placeholder="Jakarta" />
              <F label="Bandara Asal" value={form.originAirport} onChange={v => setForm({...form, originAirport: v})} placeholder="Soekarno Hatta" />
              <F label="Negara Asal" value={form.originCountry} onChange={v => setForm({...form, originCountry: v})} />
              <F label="Kode Tujuan" value={form.destinationCode} onChange={v => setForm({...form, destinationCode: v})} placeholder="DPS" />
              <F label="Kota Tujuan" value={form.destinationCity} onChange={v => setForm({...form, destinationCity: v})} placeholder="Bali" />
              <F label="Bandara Tujuan" value={form.destinationAirport} onChange={v => setForm({...form, destinationAirport: v})} />
              <F label="Negara Tujuan" value={form.destinationCountry} onChange={v => setForm({...form, destinationCountry: v})} />
              <F label="Waktu Berangkat" type="datetime-local" value={form.departureTime} onChange={v => setForm({...form, departureTime: v})} />
              <F label="Waktu Tiba" type="datetime-local" value={form.arrivalTime} onChange={v => setForm({...form, arrivalTime: v})} />
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">KELAS</label>
                <select className="input" value={form.class} onChange={e => setForm({...form, class: e.target.value})}>
                  <option value="economy">Economy</option>
                  <option value="business">Business</option>
                  <option value="first">First Class</option>
                </select>
              </div>
              <F label="Harga Dasar (Rp)" type="number" value={String(form.basePrice)} onChange={v => setForm({...form, basePrice: +v})} />
              <F label="Pajak (Rp)" type="number" value={String(form.tax)} onChange={v => setForm({...form, tax: +v})} />
              <F label="Total Kursi" type="number" value={String(form.totalSeats)} onChange={v => setForm({...form, totalSeats: +v})} />
              <F label="Kursi Tersedia" type="number" value={String(form.availableSeats)} onChange={v => setForm({...form, availableSeats: +v})} />
              <F label="Tipe Pesawat" value={form.aircraftType} onChange={v => setForm({...form, aircraftType: v})} placeholder="Boeing 737-800" />
            </div>
            <div className="flex gap-3 p-6 pt-0">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Batal</button>
              <button onClick={() => createMut.mutate(form)} disabled={createMut.isPending} className="btn-primary flex-1 justify-center">
                {createMut.isPending ? <Loader2 className="animate-spin" size={18} /> : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function F({ label, value, onChange, type = 'text', placeholder = '' }: any) {
  return (
    <div>
      <label className="text-xs font-semibold text-gray-500 mb-1 block">{label}</label>
      <input type={type} className="input" placeholder={placeholder} value={value}
        onChange={e => onChange(e.target.value)} />
    </div>
  )
}
