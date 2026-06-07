import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2, Eye, EyeOff, Plane } from 'lucide-react'
import { authApi } from '../../api'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password.length < 8) { toast.error('Password minimal 8 karakter'); return }
    setLoading(true)
    try {
      const res = await authApi.register(form)
      setAuth(res.data.user, res.data.access_token)
      toast.success('Akun berhasil dibuat!')
      navigate('/')
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Gagal mendaftar')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-teal-600 to-blue-700 text-white flex-col justify-between p-12">
        <div className="flex items-center gap-2 font-bold text-2xl">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center"><Plane size={20} /></div>
          TravelSaaS
        </div>
        <div>
          <h2 className="text-4xl font-extrabold leading-tight mb-4">Mulai petualanganmu<br />hari ini! 🌍</h2>
          <p className="text-teal-100 text-lg">Daftar gratis dan temukan ribuan destinasi wisata terbaik.</p>
        </div>
        <div className="bg-white/10 rounded-2xl p-5 text-sm">
          <p className="font-semibold mb-1">✅ Gratis selamanya</p>
          <p className="font-semibold mb-1">✅ Harga terbaik dijamin</p>
          <p className="font-semibold">✅ Support 24/7</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 font-bold text-xl mb-8 text-blue-600">
            <Plane size={24} /> TravelSaaS
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Buat Akun</h1>
          <p className="text-gray-500 mb-8">Sudah punya akun? <Link to="/login" className="text-blue-600 font-semibold hover:underline">Masuk</Link></p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Nama Depan</label>
                <input className="input py-3" placeholder="Budi" value={form.firstName}
                  onChange={e => setForm({ ...form, firstName: e.target.value })} required />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Nama Belakang</label>
                <input className="input py-3" placeholder="Santoso" value={form.lastName}
                  onChange={e => setForm({ ...form, lastName: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Email</label>
              <input type="email" className="input py-3" placeholder="nama@email.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1.5 block">No. HP (opsional)</label>
              <input type="tel" className="input py-3" placeholder="08xxxxxxxxxx" value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} className="input py-3 pr-12"
                  placeholder="Min. 8 karakter" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })} required />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'Buat Akun Gratis'}
            </button>
          </form>
          <p className="text-xs text-gray-400 text-center mt-4">
            Dengan mendaftar, Anda menyetujui <a href="#" className="underline">Syarat & Ketentuan</a> kami.
          </p>
        </div>
      </div>
    </div>
  )
}
