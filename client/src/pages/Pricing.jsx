import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, Sparkles } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import GlassCard from '../components/ui/GlassCard'
import Navbar from '../components/ui/Navbar'

const FREE_FEATURES = ['2 study rooms', '5 members per room', '10 AI questions per day', 'Limited file storage']
const PREMIUM_FEATURES = ['Unlimited study rooms', 'More members per room', 'Unlimited AI questions', 'More storage', 'Advanced progress analytics']

function Pricing() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const [billing, setBilling] = useState('monthly')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const sub = user?.subscription
  const isPremium = sub?.plan === 'premium' && new Date(sub.endDate) > new Date()

  const handleUpgrade = async () => {
    setError('')
    setLoading(true)
    try {
      const { data } = await axios.post('/api/payments/create-order', { billing })

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'StudyRoom AI',
        description: `Premium (${billing})`,
        order_id: data.orderId,
        prefill: { name: user?.name, email: user?.email },
        theme: { color: '#4F46E5' },
        handler: async (response) => {
          try {
            const res = await axios.post('/api/payments/verify', response)
            setUser(res.data)
            setSuccess(true)
          } catch {
            setError('Payment went through but verification failed. Please contact support.')
          } finally {
            setLoading(false)
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      })

      rzp.on('payment.failed', (r) => {
        setError(r.error?.description || 'Payment failed')
        setLoading(false)
      })

      rzp.open()
    } catch (err) {
      setError(err.response?.data?.error || 'Could not start payment')
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen bg-[#090B10] text-slate-100"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      <Navbar />

      <div className="max-w-3xl mx-auto px-6 py-10">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-sm font-semibold mb-6 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <div className="text-center mb-8">
          <h1
            className="text-3xl font-bold text-white tracking-tight"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Choose your plan
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Learn together. Stay consistent. Achieve more.
          </p>
        </div>

        <div className="flex justify-center gap-2 mb-8">
          {['monthly', 'yearly'].map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBilling(b)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold capitalize transition-all ${
                billing === b
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        {success && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-sm font-medium text-center">
            You&apos;re now on Premium. Enjoy unlimited rooms!
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/15 border border-rose-400/30 text-rose-300 text-sm font-medium text-center">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <h2
              className="text-lg font-bold text-white"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              Free
            </h2>
            <p className="text-3xl font-extrabold text-white mt-2">₹0</p>
            <ul className="mt-5 space-y-2.5">
              {FREE_FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                  <Check size={16} className="text-slate-400 shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <div className="mt-6 text-center text-xs font-semibold text-slate-400">
              {isPremium ? '' : 'Your current plan'}
            </div>
          </GlassCard>

          <GlassCard className="p-6 border-indigo-400/40 shadow-lg shadow-indigo-500/10">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-400" />
              <h2
                className="text-lg font-bold text-white"
                style={{ fontFamily: 'Space Grotesk, sans-serif' }}
              >
                Premium
              </h2>
            </div>
            <p className="text-3xl font-extrabold text-white mt-2">
              {billing === 'monthly' ? '₹149' : '₹1499'}
              <span className="text-sm font-medium text-slate-400">
                {' '}
                / {billing === 'monthly' ? 'month' : 'year'}
              </span>
            </p>
            <ul className="mt-5 space-y-2.5">
              {PREMIUM_FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                  <Check size={16} className="text-indigo-400 shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={handleUpgrade}
              disabled={loading}
              className="mt-6 w-full py-3 rounded-2xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/25 transition-all disabled:opacity-50"
            >
              {loading ? 'Processing...' : isPremium ? 'Extend Premium' : 'Upgrade to Premium'}
            </button>
            {isPremium && (
              <p className="text-xs text-slate-400 text-center mt-2">
                Active until {new Date(sub.endDate).toLocaleDateString()}
              </p>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

export default Pricing