import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, Zap, Crown, ShieldCheck, User } from 'lucide-react'
import { useAuth } from '@/app/providers/AuthProvider'
import { loginSchema, type LoginFormData } from '../schemas'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { DEMO_ACCOUNTS } from '@/services/auth.service'
import { cn } from '@/lib/utils'

const ROLE_META = {
  owner: {
    icon: Crown,
    color: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    activeColor: 'border-yellow-400 bg-yellow-50',
    label: 'Owner',
    desc: 'Full access to all features',
  },
  admin: {
    icon: ShieldCheck,
    color: 'text-blue-600 bg-blue-50 border-blue-200',
    activeColor: 'border-blue-400 bg-blue-50',
    label: 'Admin',
    desc: 'Manage team & settings',
  },
  member: {
    icon: User,
    color: 'text-neutral-600 bg-neutral-50 border-neutral-200',
    activeColor: 'border-neutral-400 bg-neutral-50',
    label: 'Member',
    desc: 'View & manage own tasks',
  },
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState('')
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null)

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard'

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  function selectDemoAccount(email: string) {
    setSelectedDemo(email)
    setValue('email', email)
    setValue('password', 'demo1234')
    setServerError('')
  }

  async function onSubmit(data: LoginFormData) {
    setServerError('')
    try {
      await login(data)
      navigate(from, { replace: true })
    } catch {
      setServerError('Sign in failed. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-neutral-900">Nexora</span>
        </div>

        <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
          <div className="mb-5">
            <h1 className="text-lg font-semibold text-neutral-900">Welcome back</h1>
            <p className="text-sm text-neutral-500 mt-0.5">Sign in to your workspace</p>
          </div>

          {/* Demo account switcher */}
          <div className="mb-5">
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">
              Try a demo account
            </p>
            <div className="flex flex-col gap-2">
              {DEMO_ACCOUNTS.map(account => {
                const meta = ROLE_META[account.role]
                const Icon = meta.icon
                const isActive = selectedDemo === account.email
                return (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => selectDemoAccount(account.email)}
                    className={cn(
                      'flex items-center gap-3 rounded-lg border-2 px-3 py-2.5 text-left transition-all',
                      isActive ? meta.activeColor + ' ring-1 ring-offset-0' : 'border-neutral-100 hover:border-neutral-200 hover:bg-neutral-50'
                    )}
                  >
                    <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border', meta.color)}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-neutral-900">{account.name}</span>
                        <span className={cn('text-xs font-medium px-1.5 py-0.5 rounded-full border', meta.color)}>
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 truncate">{account.email}</p>
                    </div>
                    {isActive && (
                      <div className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />
                    )}
                  </button>
                )
              })}
            </div>
            {selectedDemo && (
              <p className="mt-2 text-xs text-neutral-400 text-center">
                Credentials auto-filled — click <span className="font-medium text-neutral-600">Sign in</span> to continue
              </p>
            )}
          </div>

          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-100" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-2 text-xs text-neutral-400">or sign in manually</span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@company.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="flex flex-col gap-1">
              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  error={errors.password?.message}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-7 text-neutral-400 hover:text-neutral-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="flex justify-end">
                <Link to="/forgot-password" className="text-xs text-blue-600 hover:underline">
                  Forgot password?
                </Link>
              </div>
            </div>

            {serverError && (
              <p className="text-xs text-red-600 bg-red-50 rounded-md px-3 py-2">{serverError}</p>
            )}

            <Button type="submit" className="w-full" loading={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-neutral-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 font-medium hover:underline">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
