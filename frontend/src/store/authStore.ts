import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  tenantId?: string
  tenant?: any
  avatar?: string
}

interface AuthState {
  user: User | null
  token: string | null
  tenantId: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string) => void
  setTenantId: (id: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      tenantId: null,
      isAuthenticated: false,

      setAuth: (user, token) => {
        localStorage.setItem('access_token', token)
        if (user.tenantId) localStorage.setItem('tenant_id', user.tenantId)
        set({
          user,
          token,
          tenantId: user.tenantId || null,
          isAuthenticated: true,
        })
      },

      setTenantId: (id) => {
        localStorage.setItem('tenant_id', id)
        set({ tenantId: id })
      },

      logout: () => {
        localStorage.removeItem('access_token')
        localStorage.removeItem('tenant_id')
        set({ user: null, token: null, tenantId: null, isAuthenticated: false })
      },
    }),
    { name: 'auth-storage' }
  )
)
