export interface AuthUser {
  id: string
  name: string
  email: string
  role: 'owner' | 'admin' | 'member'
  avatarUrl?: string
  organizationId: string
  organizationName: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  password: string
  organizationName: string
}

export interface AuthState {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
}
