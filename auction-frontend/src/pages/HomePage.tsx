import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { AUCTIONS } from '../store'

const STATS = [
  { label: 'Live Auctions', value: '24', icon: '🔴' },
  { label: 'Items Sold', value: '1,842', icon: '✅' },
  { label: 'Happy Buyers', value: '3,200+', icon: '😊' },
  { label: 'Total Value', value: '₹4.2Cr', icon: '💰' },
]

const QUICK_LINKS = [
  { path: '/overview', icon: '📋', label: 'Overview', desc: 'Platform summary & stats' },
  { path: '/items',    icon: '🏷️', label: 'Browse Items', desc: 'All auction items & prices' },
  { path: '/auction',  icon: '🔨', label: 'Live Bidding', desc: 'Join active auctions now' },
  { path: '/status',   icon: '📦', label: 'My Items', desc: 'Owned, resell & returns' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('auction_user') || '{}')
  const featured = AUCTIONS.slice(0, 3)

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">

        {/* Hero */}
        <div className="relative bg-gradient-to-br from-indigo-900/60 via-slate-800/60 to-purple-900/40 border border-indigo-500/20 rounded-3xl p-8 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-56 h-56 bg-purple-600/10 rounded-full blur-3xl" />
          </div>
          <div className="relative">
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs px-3 py-1.5 rounded-full mb-4">
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" /> Live Auctions Running
            </div>
            <h1 className="text-4xl font-bold text-white mb-3">
              Welcome back, <span className="text-indigo-400">{user.name}</span> 👋
            </h1>
            <p className="text-slate-300 text-lg mb-6 max-w-xl">
              Bid on exclusive items, win auctions, and manage your collection — all in one place.
            </p>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => navigate('/auction')}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-semibold transition shadow-lg shadow-indigo-500/20 flex items-center gap-2">
                🔨 Start Bidding
              </button>
              <button onClick={() => navigate('/items')}
                className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-xl font-semibold transition border border-slate-600 flex items-center gap-2">
                🏷️ Browse Items
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map(s => (
            <div key={s.label} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5 text-center backdrop-blur">
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-2xl font-bold text-white">{s.value}</div>
              <div className="text-slate-400 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="text-white font-bold text-xl mb-4">Quick Access</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {QUICK_LINKS.map(q => (
              <button key={q.path} onClick={() => navigate(q.path)}
                className="bg-slate-800/60 border border-slate-700/50 hover:border-indigo-500/40 rounded-2xl p-5 text-left transition-all hover:scale-[1.02] group backdrop-blur">
                <div className="text-3xl mb-3">{q.icon}</div>
                <div className="text-white font-semibold text-sm group-hover:text-indigo-400 transition">{q.label}</div>
                <div className="text-slate-500 text-xs mt-1">{q.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Featured Auctions */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-xl">Featured Auctions</h2>
            <button onClick={() => navigate('/auction')} className="text-indigo-400 hover:text-indigo-300 text-sm transition">View all →</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featured.map(a => (
              <div key={a.id} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl overflow-hidden hover:border-indigo-500/30 transition group">
                <div className="bg-gradient-to-br from-slate-700 to-slate-800 h-28 flex items-center justify-center">
                  <span className="text-5xl">{a.image}</span>
                </div>
                <div className="p-4">
                  <div className="text-white font-semibold text-sm truncate">{a.name}</div>
                  <div className="text-slate-400 text-xs mt-0.5 truncate">{a.description}</div>
                  <div className="flex items-center justify-between mt-3">
                    <div>
                      <div className="text-slate-500 text-xs">Current Bid</div>
                      <div className="text-indigo-400 font-bold">₹{a.currentPrice.toLocaleString()}</div>
                    </div>
                    <button onClick={() => navigate('/auction')}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-3 py-1.5 rounded-lg transition">
                      Bid Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </Layout>
  )
}
