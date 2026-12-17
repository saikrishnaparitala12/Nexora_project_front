import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Zap } from 'lucide-react'
import { useAuth } from '@/app/providers/AuthProvider'
import { registerSchema, type RegisterFormData } from '../schemas'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  async function onSubmit(data: RegisterFormData) {
    setServerError('')
    try {
      await registerUser(data)
      navigate('/dashboard')
    } catch {
      setServerError('Registration failed. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="h-9 w-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-xs">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-neutral-900">Nexora</span>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-200 shadow-card p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-lg font-semibold text-neutral-900">Create your account</h1>
            <p className="text-sm text-neutral-500 mt-0.5">Start your free workspace today</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full name" placeholder="Alex Johnson" error={errors.name?.message} {...register('name')} />
            <Input label="Work email" type="email" placeholder="you@company.com" error={errors.email?.message} {...register('email')} />
            <Input label="Organization name" placeholder="Acme Inc." error={errors.organizationName?.message} {...register('organizationName')} />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 8 characters"
                error={errors.password?.message}
                hint="At least 8 characters"
                {...register('password')}
              />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-7 text-neutral-400 hover:text-neutral-600">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {serverError && <p role="alert" className="text-xs text-danger-600 bg-danger-50 border border-danger-100 rounded-lg px-3 py-2">{serverError}</p>}

            <Button type="submit" className="w-full" loading={isSubmitting}>
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-neutral-500">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
