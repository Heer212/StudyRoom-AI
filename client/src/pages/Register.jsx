import { GoogleLogin } from '@react-oauth/google'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useState } from 'react'
import { Sparkles, User, Mail, Lock, ArrowRight } from 'lucide-react'
import GlassCard from '../components/ui/GlassCard'


function Register() {
  const navigate = useNavigate()
  const setUser = useAuthStore((state) => state.setUser)
  const [formData, setFormData] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await axios.post('/api/auth/register', formData)
      setUser(res.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('')
    setLoading(true)
    try {
      const res = await axios.post('/api/auth/google', {
        token: credentialResponse.credential,
      })
      setUser(res.data)
      navigate('/dashboard')
    } catch (err) {
      console.error('Google backend verification failed:', err)
      setError(err.response?.data?.error || 'Google registration failed')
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
              Create your account
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Join a study room and start learning together.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex w-full flex-col gap-3.5">
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                name="name"
                type="text"
                placeholder="Full Name"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pr-3.5 pl-10 text-sm text-white placeholder-slate-500 transition-all focus:border-indigo-500 focus:bg-white/[0.08] focus:outline-none"
              />
            </div>

            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                name="email"
                type="email"
                placeholder="Email Address"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pr-3.5 pl-10 text-sm text-white placeholder-slate-500 transition-all focus:border-indigo-500 focus:bg-white/[0.08] focus:outline-none"
              />
            </div>

            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                name="password"
                type="password"
                placeholder="Password"
                required
                value={formData.password}
                onChange={handleChange}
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
              <span>{loading ? 'Creating account...' : 'Register'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex w-full items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs font-medium text-slate-400">or</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div className="flex w-full justify-center">
            <GoogleLogin
              theme="filled_black"
              shape="pill"
              onSuccess={handleGoogleSuccess}
              onError={() => {
                console.log('Google Registration Failed')
                setError('Google sign-up was cancelled or failed')
              }}
            />
          </div>

          <p className="text-sm text-slate-400">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="font-semibold text-indigo-400 transition-colors hover:text-indigo-300"
            >
              Login here
            </button>
          </p>
        </GlassCard>
      </main>
    </div>
  )
}

export default Register