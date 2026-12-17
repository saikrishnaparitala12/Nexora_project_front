import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AuthUser, LoginCredentials, RegisterData } from '@/features/auth/types'
import { authService } from '@/services/auth.service'

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const stored = authService.getStoredUser()
    setUser(stored)
    setIsLoading(false)
  }, [])

  async function login(credentials: LoginCredentials) {
    const u = await authService.login(credentials)
    setUser(u)
  }

  async function register(data: RegisterData) {
    const u = await authService.register(data)
    setUser(u)
  }

  async function logout() {
    await authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
