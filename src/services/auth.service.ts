/**
 * MOCK AUTH ADAPTER
 * This is a frontend-only mock. No real authentication occurs.
 * Replace with real API calls in Phase 2.
 */
import type { AuthUser, LoginCredentials, RegisterData } from '@/features/auth/types'

const STORAGE_KEY = 'nexora_mock_user'

export const DEMO_ACCOUNTS: AuthUser[] = [
  {
    id: 'user-001',
    name: 'Alex Johnson',
    email: 'alex@nexora.demo',
    role: 'owner',
    organizationId: 'org-001',
    organizationName: 'Nexora Demo',
  },
  {
    id: 'user-002',
    name: 'Sarah Kim',
    email: 'sarah@nexora.demo',
    role: 'admin',
    organizationId: 'org-001',
    organizationName: 'Nexora Demo',
  },
  {
    id: 'user-003',
    name: 'Marcus Webb',
    email: 'marcus@nexora.demo',
    role: 'member',
    organizationId: 'org-001',
    organizationName: 'Nexora Demo',
  },
]

const DEMO_USER = DEMO_ACCOUNTS[0]

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthUser> {
    await delay(800)
    if (!credentials.email || !credentials.password) {
      throw new Error('Invalid credentials')
    }
    // Match against demo accounts by email, fallback to owner
    const matched = DEMO_ACCOUNTS.find(
      a => a.email.toLowerCase() === credentials.email.toLowerCase()
    ) ?? { ...DEMO_USER, email: credentials.email }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(matched))
    return matched
  },

  async register(data: RegisterData): Promise<AuthUser> {
    await delay(1000)
    const user: AuthUser = {
      ...DEMO_USER,
      name: data.name,
      email: data.email,
      organizationName: data.organizationName,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    return user
  },

  async logout(): Promise<void> {
    await delay(300)
    localStorage.removeItem(STORAGE_KEY)
  },

  getStoredUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? (JSON.parse(raw) as AuthUser) : null
    } catch {
      return null
    }
  },

  async forgotPassword(_email: string): Promise<void> {
    await delay(800)
    // Mock: always succeeds
  },

  async resetPassword(_token: string, _password: string): Promise<void> {
    await delay(800)
    // Mock: always succeeds
  },
}
