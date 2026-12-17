import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { ArrowLeft, Zap } from 'lucide-react'
import { authService } from '@/services/auth.service'
import { forgotPasswordSchema, type ForgotPasswordFormData } from '../schemas'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  })

  async function onSubmit(data: ForgotPasswordFormData) {
    setServerError('')
    try {
      await authService.forgotPassword(data.email)
      setSent(true)
    } catch {
      setServerError('We could not send the reset link. Please try again.')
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
          {sent ? (
            <div className="text-center py-4">
              <div className="h-12 w-12 rounded-full bg-success-50 flex items-center justify-center mx-auto mb-4">
                <span className="text-success-600 text-xl">✓</span>
              </div>
              <h2 className="text-base font-semibold text-neutral-900">Check your email</h2>
              <p className="text-sm text-neutral-500 mt-1">We sent a reset link to your email address. (Demo: no real email is sent.)</p>
              <Link to="/login" className="mt-4 inline-block text-sm text-brand-600 hover:underline">Back to sign in</Link>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-lg font-semibold text-neutral-900">Reset your password</h1>
                <p className="text-sm text-neutral-500 mt-0.5">Enter your email and we'll send a reset link.</p>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input label="Email" type="email" placeholder="you@company.com" error={errors.email?.message} {...register('email')} />
                {serverError && <p role="alert" className="rounded-lg border border-danger-100 bg-danger-50 px-3 py-2 text-xs text-danger-600">{serverError}</p>}
                <Button type="submit" className="w-full" loading={isSubmitting}>Send reset link</Button>
              </form>
              <div className="mt-4 flex justify-center">
                <Link to="/login" className="flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
