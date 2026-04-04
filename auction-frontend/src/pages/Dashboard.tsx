import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import Layout from '../components/Layout'

const API = 'http://localhost:8000'

type Stats = { active_auctions: number; total_bids: number; total_revenue: number; total_users: number }
type TopAuction = { name: string; price: number; status: string; bids: number }
type CategoryItem = { name: string; value: number; color: string }
type BidActivity = { time: string; bids: number; amount: number }

const colorMap: Record<string, string> = {
  indigo:  'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
  purple:  'bg-purple-500/10 border-purple-500/20 text-purple-400',
  emerald: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
  cyan:    'bg-cyan-500/10 border-cyan-500/20 text-cyan-400',
}

const ttStyle = { background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }

export default function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('auction_user') || '{}')

  const [stats,        setStats]        = useState<Stats | null>(null)
  const [topAuctions,  setTopAuctions]  = useState<TopAuction[]>([])
  const [categoryData, setCategoryData] = useState<CategoryItem[]>([])
  const [bidActivity,  setBidActivity]  = useState<BidActivity[]>([])
  const [loading,      setLoading]      = useState(true)

  useEffect(() => {
    fetch(`${API}/dashboard-stats`)
      .then(r => r.json())
      .then(data => {
        setStats(data.stats)
        setTopAuctions(data.top_auctions)
        setCategoryData(data.category_data)
        setBidActivity(data.bid_activity)
      })
      .catch(() => {
        // fallback to store data if backend offline
        import('../store').then(({ AUCTIONS }) => {
          const totalBids = AUCTIONS.reduce((s, a) => s + a.totalBids, 0)
          const revenue   = AUCTIONS.reduce((s, a) => s + a.currentPrice, 0)
          setStats({ active_auctions: AUCTIONS.filter(a => a.endTime > Date.now()).length, total_bids: totalBids, total_revenue: revenue, total_users: 0 })

          const sorted = [...AUCTIONS].sort((a, b) => b.totalBids - a.totalBids).slice(0, 5)
          setTopAuctions(sorted.map(a => ({ name: a.name, price: a.currentPrice, status: a.endTime > Date.now() ? 'Live' : 'Ended', bids: a.totalBids })))

          const catMap: Record<string, number> = {}
          AUCTIONS.forEach(a => { catMap[a.category] = (catMap[a.category] || 0) + 1 })
          const colors = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b']
          setCategoryData(Object.entries(catMap).map(([name, v], i) => ({ name, value: Math.round(v / AUCTIONS.length * 100), color: colors[i % colors.length] })))

          setBidActivity(AUCTIONS.map(a => ({ time: a.name.slice(0, 10), bids: a.totalBids, amount: a.currentPrice })))
        })
      })
      .finally(() => setLoading(false))
  }, [])

  const statCards = stats ? [
    { label: 'Active Auctions',  value: stats.active_auctions,                                    icon: '🔴', color: 'indigo' },
    { label: 'Total Bids',       value: stats.total_bids.toLocaleString(),                        icon: '📊', color: 'purple' },
    { label: 'Total Revenue',    value: `₹${(stats.total_revenue / 100000).toFixed(1)}L`,         icon: '💰', color: 'emerald' },
    { label: 'Registered Users', value: stats.total_users.toLocaleString(),                       icon: '👥', color: 'cyan' },
  ] : []

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Welcome back, {user.name} 👋</h1>
            <p className="text-slate-400 mt-1">Here's what's happening in your auctions today</p>
          </div>
          <button onClick={() => navigate('/auction')}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium transition flex items-center gap-2 shadow-lg shadow-indigo-500/20">
            <span>🔨</span> Go to Auctions
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64 text-slate-400">Loading dashboard data…</div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {statCards.map(stat => (
                <div key={stat.label} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5 backdrop-blur">
                  <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border text-xl mb-3 ${colorMap[stat.color]}`}>
                    {stat.icon}
                  </div>
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-slate-400 text-sm mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

              {/* Area Chart — bids per item */}
              <div className="lg:col-span-2 bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
                <h3 className="text-white font-semibold mb-1">Bid Activity</h3>
                <p className="text-slate-400 text-sm mb-6">Bids placed per auction item</p>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={bidActivity}>
                    <defs>
                      <linearGradient id="bidGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="time" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <Tooltip contentStyle={ttStyle} />
                    <Area type="monotone" dataKey="bids" stroke="#6366f1" fill="url(#bidGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Pie Chart — category distribution */}
              <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
                <h3 className="text-white font-semibold mb-1">By Category</h3>
                <p className="text-slate-400 text-sm mb-4">Auction distribution</p>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                      {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={ttStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-2">
                  {categoryData.map(c => (
                    <div key={c.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} />
                        <span className="text-slate-300">{c.name}</span>
                      </div>
                      <span className="text-slate-400">{c.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bar Chart + Top Auctions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* Bar Chart — revenue per item */}
              <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
                <h3 className="text-white font-semibold mb-1">Current Price per Item</h3>
                <p className="text-slate-400 text-sm mb-6">Bid amounts (₹) per auction</p>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={bidActivity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="time" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <Tooltip contentStyle={ttStyle} formatter={(v) => [`₹${Number(v).toLocaleString()}`, 'Amount']} />
                    <Bar dataKey="amount" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Top Auctions Table */}
              <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
                <h3 className="text-white font-semibold mb-1">Top Auctions</h3>
                <p className="text-slate-400 text-sm mb-4">Most active right now</p>
                <div className="space-y-3">
                  {topAuctions.map((a, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-slate-700/50 last:border-0">
                      <div>
                        <div className="text-white text-sm font-medium">{a.name}</div>
                        <div className="text-slate-400 text-xs mt-0.5">{a.bids} bids</div>
                      </div>
                      <div className="text-right">
                        <div className="text-white text-sm font-semibold">₹{Number(a.price).toLocaleString()}</div>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          a.status === 'Live' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-600/50 text-slate-400'
                        }`}>
                          {a.status === 'Live' && <span className="inline-block w-1.5 h-1.5 bg-emerald-400 rounded-full mr-1 animate-pulse" />}
                          {a.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  )
}
