import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Sparkles, LayoutDashboard, CreditCard, LogOut, LogIn } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { socket } from '../../socket'

export default function Navbar() {
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const handleLogout = async () => {
    try {
      await axios.post('/api/auth/logout')
    } catch {
      // Proceed with local state cleanup even if endpoint isn't needed
    } finally {
      socket.disconnect()
      setUser(null)
      navigate('/')
    }
  }

  const navLinkClass = (path) =>
    `flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
      pathname === path
        ? 'bg-white/10 text-white'
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0D13]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-base font-semibold tracking-tight text-white">
            StudyRoom AI
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {user && (
            <Link to="/dashboard" className={navLinkClass('/dashboard')}>
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          )}
          <Link to="/pricing" className={navLinkClass('/pricing')}>
            <CreditCard className="h-4 w-4" />
            <span className="hidden sm:inline">Pricing</span>
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden md:inline-block text-sm text-slate-300">
                {user.name || user.email}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link
              to="/"
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}