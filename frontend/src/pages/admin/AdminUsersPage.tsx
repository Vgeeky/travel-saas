import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Loader2, X, UserX } from 'lucide-react'
import { usersApi } from '../../api'
import { formatDate } from '../../utils/format'
import toast from 'react-hot-toast'

const ROLE_BADGE: Record<string, string> = {
  super_admin: 'bg-red-100 text-red-700',
  tenant_admin: 'bg-purple-100 text-purple-700',
  tenant_staff: 'bg-blue-100 text-blue-700',
  customer: 'bg-gray-100 text-gray-600',
}

export default function AdminUsersPage() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '', role: 'tenant_staff' })

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page],
    queryFn: () => usersApi.findAll({ page, limit: 20 }).then(r => r.data),
  })

  const createMut = useMutation({
    mutationFn: (d: any) => usersApi.createStaff(d),
    onSuccess: () => {
      toast.success('Staff ditambahkan')
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      setShowModal(false)
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Gagal'),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Pengguna</h1>
          <p className="text-gray-500 text-sm">Kelola pengguna & staff</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus size={18} /> Tambah Staff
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
                  {['Nama', 'Email', 'Role', 'Status', 'Bergabung'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data?.data?.map((u: any) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-700">
                          {u.firstName?.[0]}{u.lastName?.[0]}
                        </div>
                        <div>
                          <div className="font-semibold">{u.firstName} {u.lastName}</div>
                          <div className="text-xs text-gray-400">{u.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{u.email}</td>
                    <td className="py-3 px-4">
                      <span className={`badge text-xs ${ROLE_BADGE[u.role] || 'bg-gray-100 text-gray-600'}`}>
                        {u.role?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`badge text-xs ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {u.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-400 text-xs">{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">Total: {data?.total} pengguna</span>
              <div className="flex gap-2">
                <button disabled={page===1} onClick={() => setPage(p=>p-1)} className="btn-secondary text-xs py-1.5 px-3">← Prev</button>
                <button disabled={page*20>=(data?.total||0)} onClick={() => setPage(p=>p+1)} className="btn-secondary text-xs py-1.5 px-3">Next →</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="font-bold text-xl">Tambah Staff</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-xl"><X size={18} /></button>
            </div>
            <div className="p-6 grid grid-cols-2 gap-4">
              {[['Nama Depan','firstName',''],['Nama Belakang','lastName',''],['Email','email',''],['No. HP','phone',''],['Password','password','']].map(([l,k]) => (
                <div key={k} className={k==='email' || k==='password' ? 'col-span-2' : ''}>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">{l}</label>
                  <input type={k==='password'?'password':k==='email'?'email':'text'} className="input"
                    value={(form as any)[k]} onChange={e => setForm({...form, [k]: e.target.value})} />
                </div>
              ))}
              <div className="col-span-2">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">ROLE</label>
                <select className="input" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="tenant_staff">Staff</option>
                  <option value="tenant_admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 p-6 pt-0">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Batal</button>
              <button onClick={() => createMut.mutate(form)} disabled={createMut.isPending} className="btn-primary flex-1 justify-center">
                {createMut.isPending ? <Loader2 className="animate-spin" size={18} /> : 'Tambah Staff'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
