import { useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { getOwnedItems } from '../store'

const NAV = [
  { path: '/home',      icon: '🏠', label: 'Home' },
  { path: '/overview',  icon: '📋', label: 'Overview' },
  { path: '/dashboard', icon: '📊', label: 'Dashboard' },
  { path: '/items',     icon: '🏷️', label: 'Items' },
  { path: '/auction',   icon: '🔨', label: 'Bidding' },
  { path: '/status',    icon: '📦', label: 'My Items' },
  { path: '/profile',   icon: '👤', label: 'Profile' },
  { path: '/about',     icon: 'ℹ️', label: 'About Us' },
  { path: '/contact',   icon: '✉️', label: 'Contact' },
]

const ADMIN_NAV = { path: '/admin', icon: '🛡️', label: 'Admin' }

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = JSON.parse(localStorage.getItem('auction_user') || '{}')
  const isAdmin = user.email === 'admin@bidvault.com'
  const [collapsed, setCollapsed] = useState(false)
  const ownedCount = getOwnedItems().filter(i => i.status === 'owned' || i.status === 'reselling').length

  const logout = () => { localStorage.removeItem('auction_user'); navigate('/login') }

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden bg-slate-800/90 backdrop-blur border-b border-slate-700/50 sticky top-0 z-40 px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/home')}>
          <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center text-sm">🔨</div>
          <span className="text-white font-bold">BidVault</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          {NAV.slice(0, 6).map(n => (
            <button key={n.path} onClick={() => navigate(n.path)}
              className={`px-2 py-1 rounded-lg text-xs whitespace-nowrap transition ${location.pathname === n.path ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              {n.icon}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col bg-slate-800/60 backdrop-blur-xl border-r border-slate-700/50 sticky top-0 h-screen transition-all duration-300 ${collapsed ? 'w-16' : 'w-56'}`}>
        {/* Logo */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-slate-700/50">
          {!collapsed && (
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/home')}>
              <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center text-sm">🔨</div>
              <span className="text-white font-bold">BidVault</span>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="text-slate-400 hover:text-white transition ml-auto">
            {collapsed ? '→' : '←'}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {NAV.map(n => {
            const active = location.pathname === n.path
            const badge = n.path === '/status' && ownedCount > 0 ? ownedCount : null
            return (
              <button key={n.path} onClick={() => navigate(n.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative ${
                  active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}>
                <span className="text-base flex-shrink-0">{n.icon}</span>
                {!collapsed && <span>{n.label}</span>}
                {badge && !collapsed && (
                  <span className="ml-auto bg-indigo-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{badge}</span>
                )}
                {badge && collapsed && (
                  <span className="absolute top-1 right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">{badge}</span>
                )}
              </button>
            )
          })}
          {isAdmin && (
            <button onClick={() => navigate(ADMIN_NAV.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mt-2 border ${
                location.pathname === ADMIN_NAV.path
                  ? 'bg-amber-500/20 border-amber-500/30 text-amber-400'
                  : 'text-amber-500/70 hover:text-amber-400 hover:bg-amber-500/10 border-amber-500/20'
              }`}>
              <span className="text-base flex-shrink-0">{ADMIN_NAV.icon}</span>
              {!collapsed && <span>{ADMIN_NAV.label}</span>}
            </button>
          )}
        </nav>

        {/* User */}
        <div className="border-t border-slate-700/50 p-3">
          {!collapsed ? (
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-sm text-white font-bold flex-shrink-0">
                {user.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="min-w-0">
                <div className="text-white text-xs font-semibold truncate">{user.name}</div>
                <div className="text-slate-500 text-xs truncate">{user.email}</div>
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-sm text-white font-bold mx-auto mb-2">
              {user.name?.[0]?.toUpperCase() || 'U'}
            </div>
          )}
          <button onClick={logout} className={`w-full text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 py-1.5 rounded-lg transition ${collapsed ? 'px-0' : 'px-2 text-left'}`}>
            {collapsed ? '🚪' : '🚪 Logout'}
          </button>
        </div>
      </aside>
    </>
  )
}
