import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Save, Palette, Globe, CreditCard, Bell } from 'lucide-react'
import { tenantsApi } from '../../api'
import toast from 'react-hot-toast'

export default function AdminSettingsPage() {
  const qc = useQueryClient()
  const [tab, setTab] = useState('general')
  const [form, setForm] = useState<any>({})
  const [settings, setSettings] = useState<any>({})

  const { data: tenant, isLoading } = useQuery({
    queryKey: ['tenant-me'],
    queryFn: () => tenantsApi.getMe().then(r => r.data),
  })

  useEffect(() => {
    if (tenant) {
      setForm({
        name: tenant.name || '',
        email: tenant.email || '',
        phone: tenant.phone || '',
        address: tenant.address || '',
        primaryColor: tenant.primaryColor || '#2563eb',
        secondaryColor: tenant.secondaryColor || '#1d4ed8',
        domain: tenant.domain || '',
      })
      setSettings({
        currency: tenant.settings?.currency || 'IDR',
        timezone: tenant.settings?.timezone || 'Asia/Jakarta',
        language: tenant.settings?.language || 'id',
        enableFlights: tenant.settings?.enableFlights ?? true,
        enableHotels: tenant.settings?.enableHotels ?? true,
        enableTours: tenant.settings?.enableTours ?? true,
        markupPercentage: tenant.settings?.markupPercentage || 0,
      })
    }
  }, [tenant])

  const updateMut = useMutation({
    mutationFn: () => tenantsApi.update(form),
    onSuccess: () => { toast.success('Pengaturan disimpan'); qc.invalidateQueries({ queryKey: ['tenant-me'] }) },
    onError: () => toast.error('Gagal menyimpan'),
  })

  const updateSettingsMut = useMutation({
    mutationFn: () => tenantsApi.updateSettings(settings),
    onSuccess: () => { toast.success('Pengaturan bisnis disimpan'); qc.invalidateQueries({ queryKey: ['tenant-me'] }) },
    onError: () => toast.error('Gagal menyimpan'),
  })

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="animate-spin text-blue-600" size={32} /></div>

  const TABS = [
    { key: 'general', icon: <Globe size={16} />, label: 'Umum' },
    { key: 'appearance', icon: <Palette size={16} />, label: 'Tampilan' },
    { key: 'business', icon: <CreditCard size={16} />, label: 'Bisnis' },
  ]

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900">Pengaturan</h1>
        <p className="text-gray-500 text-sm">Konfigurasi platform travel Anda</p>
      </div>

      {/* Tenant info badge */}
      <div className="card p-4 mb-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white text-lg"
          style={{ background: form.primaryColor || '#2563eb' }}>
          {tenant?.name?.[0]}
        </div>
        <div>
          <div className="font-bold text-gray-900">{tenant?.name}</div>
          <div className="text-sm text-gray-500">
            Subdomain: <span className="font-mono text-blue-600">{tenant?.slug}.travelsaas.com</span>
          </div>
        </div>
        <div className="ml-auto">
          <span className={`badge text-sm px-3 py-1 ${
            tenant?.status === 'active' ? 'bg-green-100 text-green-700' :
            tenant?.status === 'trial' ? 'bg-yellow-100 text-yellow-700' :
            'bg-red-100 text-red-700'
          }`}>
            {tenant?.plan?.toUpperCase()} · {tenant?.status}
          </span>
        </div>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* General */}
      {tab === 'general' && (
        <div className="card p-6 space-y-5">
          <h2 className="font-bold text-gray-900">Informasi Umum</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              ['Nama Bisnis', 'name', 'text', 'PT Travel Indonesia'],
              ['Email Bisnis', 'email', 'email', 'info@travel.com'],
              ['No. Telepon', 'phone', 'tel', '+62-21-xxx'],
              ['Custom Domain', 'domain', 'text', 'www.travelku.com'],
            ].map(([l, k, t, p]) => (
              <div key={k}>
                <label className="text-xs font-semibold text-gray-500 mb-1.5 block">{l}</label>
                <input type={t} className="input" placeholder={p} value={form[k] || ''}
                  onChange={e => setForm({ ...form, [k]: e.target.value })} />
              </div>
            ))}
            <div className="col-span-2">
              <label className="text-xs font-semibold text-gray-500 mb-1.5 block">ALAMAT</label>
              <textarea className="input min-h-[80px]" placeholder="Jl. Sudirman No. 1, Jakarta Pusat"
                value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })} />
            </div>
          </div>
          <button onClick={() => updateMut.mutate()} disabled={updateMut.isPending} className="btn-primary">
            {updateMut.isPending ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            Simpan
          </button>
        </div>
      )}

      {/* Appearance */}
      {tab === 'appearance' && (
        <div className="card p-6 space-y-5">
          <h2 className="font-bold text-gray-900">Tampilan & Branding</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1.5 block">WARNA UTAMA</label>
              <div className="flex gap-2 items-center">
                <input type="color" className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer p-1"
                  value={form.primaryColor || '#2563eb'}
                  onChange={e => setForm({ ...form, primaryColor: e.target.value })} />
                <input className="input" value={form.primaryColor || '#2563eb'}
                  onChange={e => setForm({ ...form, primaryColor: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1.5 block">WARNA SEKUNDER</label>
              <div className="flex gap-2 items-center">
                <input type="color" className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer p-1"
                  value={form.secondaryColor || '#1d4ed8'}
                  onChange={e => setForm({ ...form, secondaryColor: e.target.value })} />
                <input className="input" value={form.secondaryColor || '#1d4ed8'}
                  onChange={e => setForm({ ...form, secondaryColor: e.target.value })} />
              </div>
            </div>
          </div>
          {/* Color preview */}
          <div className="rounded-xl overflow-hidden border border-gray-100">
            <div className="h-16 flex items-center px-6 text-white font-bold text-lg"
              style={{ background: `linear-gradient(135deg, ${form.primaryColor || '#2563eb'}, ${form.secondaryColor || '#1d4ed8'})` }}>
              Preview Header — {form.name || 'Nama Bisnis Anda'}
            </div>
            <div className="p-4 bg-gray-50 flex gap-3">
              <button className="text-sm px-4 py-2 rounded-xl text-white font-semibold"
                style={{ background: form.primaryColor || '#2563eb' }}>Tombol Utama</button>
              <button className="text-sm px-4 py-2 rounded-xl font-semibold border-2"
                style={{ color: form.primaryColor || '#2563eb', borderColor: form.primaryColor || '#2563eb' }}>Tombol Outline</button>
            </div>
          </div>
          <button onClick={() => updateMut.mutate()} disabled={updateMut.isPending} className="btn-primary">
            {updateMut.isPending ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            Simpan Tampilan
          </button>
        </div>
      )}

      {/* Business */}
      {tab === 'business' && (
        <div className="card p-6 space-y-5">
          <h2 className="font-bold text-gray-900">Pengaturan Bisnis</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1.5 block">MATA UANG</label>
              <select className="input" value={settings.currency} onChange={e => setSettings({ ...settings, currency: e.target.value })}>
                <option value="IDR">IDR - Rupiah</option>
                <option value="USD">USD - US Dollar</option>
                <option value="SGD">SGD - Singapore Dollar</option>
                <option value="MYR">MYR - Malaysian Ringgit</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1.5 block">TIMEZONE</label>
              <select className="input" value={settings.timezone} onChange={e => setSettings({ ...settings, timezone: e.target.value })}>
                <option value="Asia/Jakarta">WIB (Jakarta)</option>
                <option value="Asia/Makassar">WITA (Makassar)</option>
                <option value="Asia/Jayapura">WIT (Jayapura)</option>
                <option value="Asia/Singapore">Singapore</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1.5 block">MARKUP HARGA (%)</label>
              <input type="number" min={0} max={100} className="input" value={settings.markupPercentage}
                onChange={e => setSettings({ ...settings, markupPercentage: +e.target.value })} />
              <p className="text-xs text-gray-400 mt-1">Markup otomatis ditambahkan ke semua harga</p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">Fitur yang Aktif</h3>
            {[
              ['enableFlights', '✈ Penerbangan', 'Aktifkan modul booking tiket pesawat'],
              ['enableHotels', '🏨 Hotel', 'Aktifkan modul booking hotel'],
              ['enableTours', '🗺 Paket Tour', 'Aktifkan modul paket wisata'],
            ].map(([key, label, desc]) => (
              <label key={key} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 cursor-pointer hover:bg-gray-50">
                <div>
                  <div className="font-medium text-gray-900">{label}</div>
                  <div className="text-xs text-gray-400">{desc}</div>
                </div>
                <div className={`w-11 h-6 rounded-full transition-colors relative ${settings[key] ? 'bg-blue-600' : 'bg-gray-200'}`}
                  onClick={() => setSettings({ ...settings, [key]: !settings[key] })}>
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm ${settings[key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </div>
              </label>
            ))}
          </div>

          <button onClick={() => updateSettingsMut.mutate()} disabled={updateSettingsMut.isPending} className="btn-primary">
            {updateSettingsMut.isPending ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            Simpan Pengaturan
          </button>
        </div>
      )}
    </div>
  )
}
