import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { Sparkles, Mail, KeyRound, Lock, ArrowRight, ArrowLeft } from 'lucide-react'
import GlassCard from '../components/ui/GlassCard'

function ForgotPassword() {
  const navigate = useNavigate()
  const [step, setStep] = useState('email') // 'email' | 'otp' | 'reset'
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSendOtp = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await axios.post('/api/auth/forgot-password', { email })
      setMessage(res.data.message)
      setStep('otp')
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await axios.post('/api/auth/verify-otp', { email, otp })
      setStep('reset')
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await axios.post('/api/auth/reset-password', { email, otp, newPassword })
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen bg-[#090B10] text-slate-100"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      

      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col items-center justify-center px-6 py-10">
        <GlassCard className="flex w-full flex-col items-center gap-5 p-7 sm:p-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-500/20 text-indigo-300 shadow-lg shadow-indigo-500/15">
            <Sparkles size={26} />
          </div>

          <div className="text-center">
            <h1
              className="text-2xl font-bold tracking-tight text-white"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              {step === 'email' && 'Reset your password'}
              {step === 'otp' && 'Enter the code'}
              {step === 'reset' && 'Set a new password'}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {step === 'email' && "We'll send a code to your email."}
              {step === 'otp' && `Check ${email} for a 6-digit code.`}
              {step === 'reset' && 'Choose a new password for your account.'}
            </p>
          </div>

          {message && step === 'otp' && (
            <p className="w-full rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-center text-xs font-medium text-emerald-300">
              {message}
            </p>
          )}

          {step === 'email' && (
            <form onSubmit={handleSendOtp} className="flex w-full flex-col gap-3.5">
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  placeholder="Email Address"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pr-3.5 pl-10 text-sm text-white placeholder-slate-500 transition-all focus:border-indigo-500 focus:bg-white/[0.08] focus:outline-none"
                />
              </div>
              {error && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="mt-1 flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/25 transition-all hover:bg-indigo-500 disabled:opacity-50"
              >
                <span>{loading ? 'Sending...' : 'Send Code'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="flex w-full flex-col gap-3.5">
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="6-digit code"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pr-3.5 pl-10 text-center text-sm font-bold tracking-[0.5em] text-white placeholder-slate-500 transition-all focus:border-indigo-500 focus:bg-white/[0.08] focus:outline-none"
                />
              </div>
              {error && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="mt-1 flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/25 transition-all hover:bg-indigo-500 disabled:opacity-50"
              >
                <span>{loading ? 'Verifying...' : 'Verify Code'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleResetPassword} className="flex w-full flex-col gap-3.5">
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  placeholder="New password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pr-3.5 pl-10 text-sm text-white placeholder-slate-500 transition-all focus:border-indigo-500 focus:bg-white/[0.08] focus:outline-none"
                />
              </div>
              {error && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="mt-1 flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/25 transition-all hover:bg-indigo-500 disabled:opacity-50"
              >
                <span>{loading ? 'Resetting...' : 'Reset Password'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to login</span>
          </button>
        </GlassCard>
      </main>
    </div>
  )
}

export default ForgotPassword