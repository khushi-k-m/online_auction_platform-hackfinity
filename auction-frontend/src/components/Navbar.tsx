import { useNavigate, useLocation } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = JSON.parse(localStorage.getItem('auction_user') || '{}')

  const logout = () => {
    localStorage.removeItem('auction_user')
    navigate('/login')
  }

  const links = [
    { path: '/dashboard', label: '📊 Dashboard' },
    { path: '/auction', label: '🔨 Auctions' },
  ]

  return (
    <nav className="bg-slate-800/80 backdrop-blur-xl border-b border-slate-700/50 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-sm">🔨</div>
            <span className="text-white font-bold text-lg">BidVault</span>
          </div>

          {/* Nav Links */}
          <div className="hidden sm:flex items-center gap-1">
            {links.map(link => (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  location.pathname === link.path
                    ? 'bg-indigo-600/20 text-indigo-400'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>

        {/* User */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-slate-700/50 rounded-xl px-3 py-1.5">
            <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-xs text-white font-bold">
              {user.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <span className="text-slate-300 text-sm">{user.name}</span>
          </div>
          <button
            onClick={logout}
            className="text-slate-400 hover:text-red-400 text-sm px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}
