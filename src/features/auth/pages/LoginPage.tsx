import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, Zap, Crown, ShieldCheck, User, ArrowRight } from 'lucide-react'
import { useAuth } from '@/app/providers/AuthProvider'
import { loginSchema, type LoginFormData } from '../schemas'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { DEMO_ACCOUNTS } from '@/services/auth.service'
import { cn } from '@/lib/utils'

const ROLE_META = {
  owner: {
    icon: Crown,
    pill: 'bg-warning-50 text-warning-600 border border-warning-200',
    ring: 'ring-2 ring-warning-300 border-warning-200 bg-warning-50/50',
    dot: 'bg-warning-400',
  },
  admin: {
    icon: ShieldCheck,
    pill: 'bg-brand-50 text-brand-700 border border-brand-200',
    ring: 'ring-2 ring-brand-300 border-brand-200 bg-brand-50/50',
    dot: 'bg-brand-500',
  },
  member: {
    icon: User,
    pill: 'bg-neutral-100 text-neutral-600 border border-neutral-200',
    ring: 'ring-2 ring-neutral-300 border-neutral-200 bg-neutral-50',
    dot: 'bg-neutral-400',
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
      setServerError('Invalid credentials. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-[420px] xl:w-[480px] flex-col justify-between bg-brand-600 p-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center">
            <Zap className="h-5 w-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-lg font-bold text-white">Nexora</span>
        </div>

        <div>
          <h2 className="text-3xl font-bold text-white leading-tight">
            Run your business<br />from one place.
          </h2>
          <p className="mt-3 text-brand-200 text-sm leading-relaxed">
            Customers, leads, tasks, invoices and reports — all in a single, beautiful workspace.
          </p>

          <div className="mt-8 space-y-3">
            {['CRM & Lead Pipeline', 'Task & Workflow Management', 'Quotations & Invoicing', 'Reports & Analytics'].map(f => (
              <div key={f} className="flex items-center gap-2.5 text-sm text-brand-100">
                <div className="h-5 w-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <ArrowRight className="h-3 w-3 text-white" />
                </div>
                {f}
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-brand-300">© 2024 Nexora · Demo environment</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <div className="h-9 w-9 rounded-xl bg-brand-600 flex items-center justify-center">
              <Zap className="h-5 w-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold text-neutral-900">Nexora</span>
          </div>

          <div className="mb-7">
            <h1 className="text-2xl font-bold text-neutral-900">Welcome back</h1>
            <p className="text-sm text-neutral-500 mt-1">Sign in to your workspace</p>
          </div>

          {/* Demo accounts */}
          <div className="mb-6">
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2.5">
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
                      'flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150',
                      isActive
                        ? meta.ring
                        : 'border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50'
                    )}
                  >
                    <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center shrink-0', meta.pill)}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-neutral-900">{account.name}</span>
                        <span className={cn('text-xs font-medium px-1.5 py-0.5 rounded-full capitalize', meta.pill)}>
                          {account.role}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 truncate">{account.email}</p>
                    </div>
                    {isActive && <span className={cn('h-2 w-2 rounded-full shrink-0', meta.dot)} />}
                  </button>
                )
              })}
            </div>
            {selectedDemo && (
              <p className="mt-2 text-xs text-neutral-400 text-center">
                Credentials auto-filled — click <span className="font-semibold text-neutral-600">Sign in</span>
              </p>
            )}
          </div>

          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-neutral-50 px-3 text-xs text-neutral-400">or sign in manually</span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder="you@company.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="flex flex-col gap-1">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                error={errors.password?.message}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="text-neutral-400 hover:text-neutral-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                {...register('password')}
              />
              <div className="flex justify-end mt-1">
                <Link to="/forgot-password" className="text-xs text-brand-600 hover:text-brand-700 hover:underline font-medium">
                  Forgot password?
                </Link>
              </div>
            </div>

            {serverError && (
              <div className="flex items-center gap-2 text-xs text-danger-600 bg-danger-50 border border-danger-100 rounded-lg px-3 py-2.5">
                {serverError}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-neutral-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-600 font-semibold hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
