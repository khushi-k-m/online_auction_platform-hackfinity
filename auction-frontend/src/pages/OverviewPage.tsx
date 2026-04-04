import { useNavigate } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import Layout from '../components/Layout'
import { AUCTIONS, getOwnedItems } from '../store'

const activityData = [
  { day: 'Mon', bids: 34, sales: 8 },
  { day: 'Tue', bids: 52, sales: 14 },
  { day: 'Wed', bids: 41, sales: 10 },
  { day: 'Thu', bids: 78, sales: 22 },
  { day: 'Fri', bids: 95, sales: 31 },
  { day: 'Sat', bids: 120, sales: 45 },
  { day: 'Sun', bids: 88, sales: 28 },
]

const timeline = [
  { time: '2 min ago', event: 'Rahul placed ₹92,000 bid on iPhone 15 Pro Max', type: 'bid' },
  { time: '5 min ago', event: 'Gold Necklace 22K sold for ₹2,60,000', type: 'sold' },
  { time: '12 min ago', event: 'New auction listed: Sony PS5 Console', type: 'new' },
  { time: '18 min ago', event: 'Priya won MacBook Pro M3 at ₹1,78,000', type: 'won' },
  { time: '25 min ago', event: 'Vintage Rolex Watch bid raised to ₹3,35,000', type: 'bid' },
  { time: '1 hr ago',  event: 'Diamond Ring auction started at ₹4,00,000', type: 'new' },
]

const typeStyle: Record<string, string> = {
  bid:  'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
  sold: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
  new:  'bg-amber-500/10 border-amber-500/20 text-amber-400',
  won:  'bg-purple-500/10 border-purple-500/20 text-purple-400',
}
const typeIcon: Record<string, string> = { bid: '🔨', sold: '✅', new: '🆕', won: '🏆' }

export default function OverviewPage() {
  const navigate = useNavigate()
  const owned = getOwnedItems()
  const liveCount = AUCTIONS.filter(a => a.endTime > Date.now()).length

  const metrics = [
    { label: 'Live Auctions', value: liveCount, icon: '🔴', color: 'text-red-400' },
    { label: 'Total Items', value: AUCTIONS.length, icon: '🏷️', color: 'text-indigo-400' },
    { label: 'Items Owned', value: owned.filter(i => i.status === 'owned').length, icon: '📦', color: 'text-emerald-400' },
    { label: 'Items Reselling', value: owned.filter(i => i.status === 'reselling').length, icon: '🔄', color: 'text-amber-400' },
    { label: 'Items Returned', value: owned.filter(i => i.status === 'returned').length, icon: '↩️', color: 'text-slate-400' },
    { label: 'Items Resold', value: owned.filter(i => i.status === 'resold').length, icon: '💸', color: 'text-purple-400' },
  ]

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Platform Overview</h1>
          <p className="text-slate-400 mt-1">Real-time summary of all auction activity</p>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics.map(m => (
            <div key={m.label} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5 backdrop-blur">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{m.icon}</span>
                <span className={`text-3xl font-bold ${m.color}`}>{m.value}</span>
              </div>
              <div className="text-slate-400 text-sm">{m.label}</div>
            </div>
          ))}
        </div>

        {/* Chart + Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Activity */}
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
            <h3 className="text-white font-semibold mb-1">Weekly Activity</h3>
            <p className="text-slate-400 text-sm mb-5">Bids & sales this week</p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="bidsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }} />
                <Area type="monotone" dataKey="bids" stroke="#6366f1" fill="url(#bidsGrad)" strokeWidth={2} name="Bids" />
                <Area type="monotone" dataKey="sales" stroke="#10b981" fill="url(#salesGrad)" strokeWidth={2} name="Sales" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Activity Timeline */}
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
            <h3 className="text-white font-semibold mb-4">Live Activity Feed</h3>
            <div className="space-y-3">
              {timeline.map((t, i) => (
                <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border ${typeStyle[t.type]}`}>
                  <span className="text-base flex-shrink-0">{typeIcon[t.type]}</span>
                  <div className="min-w-0">
                    <div className="text-sm text-white leading-snug">{t.event}</div>
                    <div className="text-xs opacity-60 mt-0.5">{t.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
          <h3 className="text-white font-semibold mb-4">Items by Category</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {['Electronics', 'Jewelry', 'Art', 'Vehicles'].map(cat => {
              const count = AUCTIONS.filter(a => a.category === cat).length
              const total = AUCTIONS.length
              const pct = Math.round((count / total) * 100)
              return (
                <div key={cat} className="bg-slate-700/40 rounded-xl p-4">
                  <div className="text-white font-semibold text-sm">{cat}</div>
                  <div className="text-2xl font-bold text-indigo-400 mt-1">{count}</div>
                  <div className="mt-2 bg-slate-600 rounded-full h-1.5">
                    <div className="bg-indigo-500 h-1.5 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="text-slate-500 text-xs mt-1">{pct}% of total</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="flex gap-3">
          <button onClick={() => navigate('/auction')} className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-semibold transition">
            🔨 Join Live Auction
          </button>
          <button onClick={() => navigate('/items')} className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-xl font-semibold transition border border-slate-600">
            🏷️ Browse All Items
          </button>
        </div>
      </div>
    </Layout>
  )
}
