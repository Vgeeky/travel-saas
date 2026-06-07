import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2, Eye, EyeOff, Plane } from 'lucide-react'
import { authApi } from '../../api'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authApi.login(form)
      setAuth(res.data.user, res.data.access_token)
      toast.success(`Selamat datang, ${res.data.user.firstName}!`)
      const role = res.data.user.role
      if (role === 'tenant_admin' || role === 'super_admin' || role === 'tenant_staff') {
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Email atau password salah')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-700 to-indigo-800 text-white flex-col justify-between p-12">
        <div className="flex items-center gap-2 font-bold text-2xl">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Plane size={20} />
          </div>
          TravelSaaS
        </div>
        <div>
          <h2 className="text-4xl font-extrabold leading-tight mb-4">
            Selamat datang<br />kembali! ✈
          </h2>
          <p className="text-blue-100 text-lg">Masuk untuk melanjutkan perjalanan impianmu.</p>
        </div>
        <div className="flex gap-4">
          {['500+ Rute', '50rb+ User', 'Rating 4.9'].map(t => (
            <div key={t} className="bg-white/10 rounded-2xl px-4 py-3 text-center">
              <div className="font-bold">{t}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 font-bold text-xl mb-8 text-blue-600">
            <Plane size={24} /> TravelSaaS
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Masuk</h1>
          <p className="text-gray-500 mb-8">Belum punya akun? <Link to="/register" className="text-blue-600 font-semibold hover:underline">Daftar gratis</Link></p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Email</label>
              <input type="email" className="input text-base py-3" placeholder="nama@email.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold text-gray-700">Password</label>
                <a href="#" className="text-xs text-blue-600 hover:underline">Lupa password?</a>
              </div>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} className="input text-base py-3 pr-12"
                  placeholder="Min. 8 karakter" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })} required />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'Masuk'}
            </button>
          </form>

          <div className="mt-8 p-4 bg-blue-50 rounded-xl text-xs text-gray-500">
            <p className="font-semibold text-gray-700 mb-1">Demo Akun:</p>
            <p>Admin: admin@demo.com / password123</p>
            <p>User: user@demo.com / password123</p>
          </div>
        </div>
      </div>
    </div>
  )
}
