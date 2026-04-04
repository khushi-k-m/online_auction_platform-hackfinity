import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { getAuctions, type Auction } from '../store'

function useCountdownLabel(endTime: number) {
  const s = Math.max(0, Math.floor((endTime - Date.now()) / 1000))
  if (s <= 0) return { label: 'Ended', urgent: false }
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
  const label = h > 0 ? `${h}h ${m}m` : `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
  return { label, urgent: s < 120 }
}

function ItemCard({ item, onView }: { item: Auction; onView: () => void }) {
  const { label, urgent } = useCountdownLabel(item.endTime)
  const pct = Math.round(((item.currentPrice - item.startPrice) / item.startPrice) * 100)
  const navigate = useNavigate()

  return (
    <div className="bg-slate-800/60 border border-slate-700/50 hover:border-indigo-500/30 rounded-2xl overflow-hidden transition-all hover:scale-[1.01] group backdrop-blur">
      <div className="bg-gradient-to-br from-slate-700 to-slate-800 h-36 flex items-center justify-center relative overflow-hidden">
        {item.imageUrl
          ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display='none' }} />
          : <span className="text-6xl">{item.image}</span>
        }
        <div className="absolute top-3 left-3">
          <span className="bg-slate-900/80 text-slate-300 text-xs px-2 py-1 rounded-full border border-slate-600/50">{item.category}</span>
        </div>
        <div className="absolute top-3 right-3">
          <span className={`text-xs px-2 py-1 rounded-full border ${urgent ? 'bg-red-500/20 border-red-500/30 text-red-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}`}>
            {label === 'Ended' ? '🏁 Ended' : `⏱ ${label}`}
          </span>
        </div>
        <div className="absolute bottom-3 right-3">
          <span className="bg-slate-900/70 text-slate-300 text-xs px-2 py-1 rounded-full">{item.condition}</span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-white font-semibold truncate">{item.name}</h3>
        <p className="text-slate-500 text-xs mt-0.5 truncate">{item.description}</p>
        <div className="text-slate-500 text-xs mt-1">Seller: <span className="text-slate-400">{item.seller}</span></div>

        {/* Price bar */}
        <div className="mt-3 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Start: ₹{item.startPrice.toLocaleString()}</span>
            <span className="text-emerald-400 font-medium">+{pct}%</span>
          </div>
          <div className="bg-slate-700 rounded-full h-1.5">
            <div className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-1.5 rounded-full" style={{ width: `${Math.min(pct, 100)}%` }} />
          </div>
          <div className="flex justify-between items-center">
            <div>
              <div className="text-slate-400 text-xs">Current Bid</div>
              <div className="text-white font-bold text-lg">₹{item.currentPrice.toLocaleString()}</div>
            </div>
            <div className="text-right">
              <div className="text-slate-500 text-xs">{item.totalBids} bids</div>
              <div className="text-slate-400 text-xs">{item.highestBidder}</div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-3">
          <button onClick={onView} className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs py-2 rounded-lg transition border border-slate-600">
            View Details
          </button>
          <button onClick={() => navigate('/auction')} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs py-2 rounded-lg transition font-semibold">
            🔨 Bid Now
          </button>
        </div>
      </div>
    </div>
  )
}

function ItemDetailModal({ item, onClose }: { item: Auction; onClose: () => void }) {
  const navigate = useNavigate()
  const pct = Math.round(((item.currentPrice - item.startPrice) / item.startPrice) * 100)
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="bg-gradient-to-br from-slate-700 to-slate-800 h-48 flex items-center justify-center relative rounded-t-2xl overflow-hidden">
          {item.imageUrl
            ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display='none' }} />
            : <span className="text-8xl">{item.image}</span>
          }
          <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white w-8 h-8 bg-slate-900/60 rounded-lg flex items-center justify-center transition">✕</button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-white font-bold text-xl">{item.name}</h2>
              <span className="bg-indigo-500/10 text-indigo-400 text-xs px-2 py-1 rounded-full border border-indigo-500/20 whitespace-nowrap">{item.category}</span>
            </div>
            <p className="text-slate-400 text-sm mt-1">{item.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Condition', value: item.condition },
              { label: 'Seller', value: item.seller },
              { label: 'Total Bids', value: item.totalBids },
              { label: 'Highest Bidder', value: item.highestBidder },
            ].map(r => (
              <div key={r.label} className="bg-slate-700/40 rounded-xl p-3">
                <div className="text-slate-400 text-xs">{r.label}</div>
                <div className="text-white text-sm font-medium mt-0.5">{r.value}</div>
              </div>
            ))}
          </div>

          <div className="bg-slate-700/30 rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Starting Price</span>
              <span className="text-white">₹{item.startPrice.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Current Bid</span>
              <span className="text-indigo-400 font-bold text-lg">₹{item.currentPrice.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Price Increase</span>
              <span className="text-emerald-400 font-semibold">+{pct}%</span>
            </div>
          </div>

          <button onClick={() => { onClose(); navigate('/auction') }}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-semibold transition">
            🔨 Go to Auction
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ItemsPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('price-high')
  const [selected, setSelected] = useState<Auction | null>(null)
  const [auctions, setAuctions] = useState<Auction[]>(() => getAuctions())

  useEffect(() => {
    const sync = () => setAuctions(getAuctions())
    window.addEventListener('admin_items_updated', sync)
    return () => window.removeEventListener('admin_items_updated', sync)
  }, [])

  const categories = ['All', ...Array.from(new Set(auctions.map(a => a.category)))]

  const filtered = auctions
    .filter(a => category === 'All' || a.category === category)
    .filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || a.description.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === 'price-high') return b.currentPrice - a.currentPrice
      if (sort === 'price-low') return a.currentPrice - b.currentPrice
      if (sort === 'bids') return b.totalBids - a.totalBids
      return a.endTime - b.endTime
    })

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Auction Items</h1>
          <p className="text-slate-400 mt-1">{auctions.length} items available · Browse and bid</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text" placeholder="🔍 Search items..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="flex-1 bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 outline-none transition text-sm"
          />
          <select value={category} onChange={e => setCategory(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-4 py-2.5 outline-none text-sm">
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sort} onChange={e => setSort(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-4 py-2.5 outline-none text-sm">
            <option value="price-high">Price: High to Low</option>
            <option value="price-low">Price: Low to High</option>
            <option value="bids">Most Bids</option>
            <option value="ending">Ending Soon</option>
          </select>
        </div>

        {/* Summary bar */}
        <div className="flex gap-4 mb-5 text-sm text-slate-400">
          <span>{filtered.length} items found</span>
          <span>·</span>
          <span className="text-emerald-400">{filtered.filter(a => a.endTime > Date.now()).length} live</span>
          <span>·</span>
          <span className="text-slate-500">{filtered.filter(a => a.endTime <= Date.now()).length} ended</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(item => (
            <ItemCard key={item.id} item={item} onView={() => setSelected(item)} />
          ))}
        </div>
      </div>

      {selected && <ItemDetailModal item={selected} onClose={() => setSelected(null)} />}
    </Layout>
  )
}
