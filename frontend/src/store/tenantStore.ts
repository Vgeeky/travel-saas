import { create } from 'zustand'

interface TenantState {
  tenant: any | null
  setTenant: (tenant: any) => void
  applyTheme: (tenant: any) => void
}

export const useTenantStore = create<TenantState>((set) => ({
  tenant: null,

  setTenant: (tenant) => {
    set({ tenant })
    useTenantStore.getState().applyTheme(tenant)
  },

  applyTheme: (tenant) => {
    if (!tenant) return
    const root = document.documentElement

    if (tenant.primaryColor) {
      // Apply tenant brand colors as CSS variables
      root.style.setProperty('--color-primary-500', tenant.primaryColor)
      root.style.setProperty('--color-primary-600', adjustColor(tenant.primaryColor, -15))
      root.style.setProperty('--color-primary-700', adjustColor(tenant.primaryColor, -30))
    }
    if (tenant.name) {
      document.title = tenant.name
    }
    if (tenant.favicon) {
      const link = document.querySelector<HTMLLinkElement>("link[rel~='icon']")
      if (link) link.href = tenant.favicon
    }
  },
}))

// Simple color darkening helper
function adjustColor(hex: string, amount: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return hex
  const r = Math.max(0, Math.min(255, parseInt(result[1], 16) + amount))
  const g = Math.max(0, Math.min(255, parseInt(result[2], 16) + amount))
  const b = Math.max(0, Math.min(255, parseInt(result[3], 16) + amount))
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}
