import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { getAuctions, saveAuctions, type Auction } from '../store'

type Tab = 'dashboard' | 'items' | 'bids' | 'winners'

const initItems = (): Auction[] => getAuctions()

const saveitems = (items: Auction[]) => saveAuctions(items)

const EMPTY_FORM = {
  name: '', image: '🏺', imageUrl: '', imageFile: '', description: '', startPrice: '', currentPrice: '',
  category: '', condition: '', seller: '', endHours: '24',
}

const EMOJIS = ['🕰️','🪙','📷','🖼️','🏺','⚔️','📻','🗿','📜','⌚','🏛️','🎭','🪆','🗡️','📿']

export default function AdminPage() {
  const [tab, setTab]         = useState<Tab>('dashboard')
  const [items, setItems]     = useState<Auction[]>(initItems)

  // keep in sync if another tab updates
  useEffect(() => {
    const sync = () => setItems(getAuctions())
    window.addEventListener('admin_items_updated', sync)
    return () => window.removeEventListener('admin_items_updated', sync)
  }, [])
  const [form, setForm]       = useState({ ...EMPTY_FORM })
  const [editId, setEditId]   = useState<number | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [bidItem, setBidItem] = useState<Auction | null>(null)
  const [formErr, setFormErr] = useState('')

  // ── fake bids per item ──────────────────────────────────────
  const fakeBids = (item: Auction) => {
    const names = ['Rahul K.','Priya S.','Amit V.','Sneha M.','Kiran P.','Raj T.','Dev M.','Meera J.']
    const count = item.totalBids
    const bids = []
    let price = item.startPrice
    for (let i = 0; i < Math.min(count, 8); i++) {
      price += Math.floor(Math.random() * 500) + 100
      bids.push({ bidder: names[i % names.length], amount: price, time: `${i + 1}h ago` })
    }
    return bids.reverse()
  }

  // ── stats ───────────────────────────────────────────────────
  const totalBids    = items.reduce((s, a) => s + a.totalBids, 0)
  const activeCount  = items.filter(a => a.endTime > Date.now()).length
  const winners      = items.filter(a => a.endTime <= Date.now())

  // ── save helpers ────────────────────────────────────────────
  const persist = (next: Auction[]) => { setItems(next); saveitems(next) }

  const openAdd = () => {
    setEditId(null)
    setForm({ ...EMPTY_FORM })
    setFormErr('')
    setShowForm(true)
  }

  const openEdit = (item: Auction) => {
    setEditId(item.id)
    setForm({
      name: item.name, image: item.image, imageUrl: item.imageUrl || '', imageFile: '',
      description: item.description,
      startPrice: String(item.startPrice), currentPrice: String(item.currentPrice),
      category: item.category, condition: item.condition, seller: item.seller,
      endHours: String(Math.max(1, Math.round((item.endTime - Date.now()) / 3600000))),
    })
    setFormErr('')
    setShowForm(true)
  }

  const handleDelete = (id: number) => {
    if (!confirm('Delete this item?')) return
    persist(items.filter(a => a.id !== id))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.startPrice || !form.category || !form.seller) {
      setFormErr('Name, start price, category and seller are required.')
      return
    }
    const sp = Number(form.startPrice)
    const cp = Number(form.currentPrice) || sp
    const endTime = Date.now() + Number(form.endHours) * 3600000
    const finalImageUrl = form.imageFile || form.imageUrl || undefined

    if (editId !== null) {
      persist(items.map(a => a.id === editId
        ? { ...a, name: form.name, image: form.image, imageUrl: finalImageUrl,
            description: form.description, startPrice: sp, currentPrice: cp,
            category: form.category, condition: form.condition, seller: form.seller, endTime }
        : a))
    } else {
      const newItem: Auction = {
        id: Date.now(), name: form.name, image: form.image, imageUrl: finalImageUrl,
        description: form.description, startPrice: sp, currentPrice: cp,
        category: form.category, condition: form.condition, seller: form.seller, endTime,
        highestBidder: '—', totalBids: 0,
      }
      persist([...items, newItem])
    }
    setShowForm(false)
  }

  const TABS: { key: Tab; icon: string; label: string }[] = [
    { key: 'dashboard', icon: '📊', label: 'Dashboard' },
    { key: 'items',     icon: '🏺', label: 'Manage Items' },
    { key: 'bids',      icon: '🔨', label: 'View Bids' },
    { key: 'winners',   icon: '🏆', label: 'Winners' },
  ]

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Admin Panel 🛡️</h1>
            <p className="text-slate-400 text-sm mt-0.5">Manage auctions, items & bids</p>
          </div>
          {tab === 'items' && (
            <button onClick={openAdd}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2">
              + Add Item
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
                tab === t.key ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
              }`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* ── DASHBOARD TAB ── */}
        {tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Total Items',      value: items.length,  icon: '🏺', color: 'indigo' },
                { label: 'Total Bids',       value: totalBids,     icon: '🔨', color: 'purple' },
                { label: 'Active Auctions',  value: activeCount,   icon: '🔴', color: 'emerald' },
              ].map(s => (
                <div key={s.label} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
                  <div className="text-3xl mb-3">{s.icon}</div>
                  <div className="text-3xl font-bold text-white">{s.value}</div>
                  <div className="text-slate-400 text-sm mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Items summary table */}
            <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
              <h3 className="text-white font-semibold mb-4">All Items Overview</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-700">
                      <th className="text-left pb-3">Item</th>
                      <th className="text-left pb-3">Category</th>
                      <th className="text-right pb-3">Start ₹</th>
                      <th className="text-right pb-3">Current ₹</th>
                      <th className="text-right pb-3">Bids</th>
                      <th className="text-left pb-3 pl-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {items.map(a => (
                      <tr key={a.id} className="text-slate-300">
                        <td className="py-3 flex items-center gap-2">{a.image} {a.name}</td>
                        <td className="py-3 text-slate-400">{a.category}</td>
                        <td className="py-3 text-right">₹{a.startPrice.toLocaleString()}</td>
                        <td className="py-3 text-right text-emerald-400 font-medium">₹{a.currentPrice.toLocaleString()}</td>
                        <td className="py-3 text-right">{a.totalBids}</td>
                        <td className="py-3 pl-4">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            a.endTime > Date.now()
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-slate-600/50 text-slate-400'
                          }`}>
                            {a.endTime > Date.now() ? '🔴 Live' : '🏁 Ended'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── MANAGE ITEMS TAB ── */}
        {tab === 'items' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {items.map(item => (
              <div key={item.id} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5 backdrop-blur">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-700 flex items-center justify-center flex-shrink-0">
                      {item.imageUrl
                        ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display='none' }} />
                        : <span className="text-2xl">{item.image}</span>
                      }
                    </div>
                    <div>
                      <div className="text-white font-semibold text-sm">{item.name}</div>
                      <div className="text-slate-500 text-xs">{item.category} · {item.condition}</div>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    item.endTime > Date.now()
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-slate-600/50 text-slate-400'
                  }`}>
                    {item.endTime > Date.now() ? 'Live' : 'Ended'}
                  </span>
                </div>
                <p className="text-slate-400 text-xs mb-3 line-clamp-2">{item.description}</p>
                <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                  <div className="bg-slate-700/40 rounded-lg p-2">
                    <div className="text-slate-500">Start Price</div>
                    <div className="text-white font-medium">₹{item.startPrice.toLocaleString()}</div>
                  </div>
                  <div className="bg-slate-700/40 rounded-lg p-2">
                    <div className="text-slate-500">Current Bid</div>
                    <div className="text-emerald-400 font-medium">₹{item.currentPrice.toLocaleString()}</div>
                  </div>
                  <div className="bg-slate-700/40 rounded-lg p-2">
                    <div className="text-slate-500">Total Bids</div>
                    <div className="text-white font-medium">{item.totalBids}</div>
                  </div>
                  <div className="bg-slate-700/40 rounded-lg p-2">
                    <div className="text-slate-500">Seller</div>
                    <div className="text-white font-medium truncate">{item.seller}</div>
                  </div>
                </div>
                <div className="text-xs text-slate-500 mb-4">
                  ⏱ Ends: {new Date(item.endTime).toLocaleString()}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(item)}
                    className="flex-1 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-400 border border-indigo-500/20 text-xs py-2 rounded-lg transition">
                    ✏️ Edit
                  </button>
                  <button onClick={() => handleDelete(item.id)}
                    className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs py-2 rounded-lg transition">
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── VIEW BIDS TAB ── */}
        {tab === 'bids' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Item list */}
            <div className="space-y-2">
              <p className="text-slate-400 text-xs mb-3">Select an item to view bids</p>
              {items.map(item => (
                <button key={item.id} onClick={() => setBidItem(item)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition ${
                    bidItem?.id === item.id
                      ? 'bg-indigo-600/20 border-indigo-500/40 text-white'
                      : 'bg-slate-800/60 border-slate-700/50 text-slate-300 hover:border-slate-600'
                  }`}>
                  <span className="text-2xl">{item.image}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{item.name}</div>
                    <div className="text-xs text-slate-500">{item.totalBids} bids · ₹{item.currentPrice.toLocaleString()}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Bid detail */}
            <div className="lg:col-span-2">
              {!bidItem ? (
                <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-12 text-center text-slate-500 backdrop-blur">
                  Select an item to view its bids
                </div>
              ) : (
                <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-3xl">{bidItem.image}</span>
                    <div>
                      <h3 className="text-white font-semibold">{bidItem.name}</h3>
                      <p className="text-slate-400 text-sm">{bidItem.totalBids} total bids · Highest: ₹{bidItem.currentPrice.toLocaleString()}</p>
                    </div>
                  </div>
                  {bidItem.totalBids === 0 ? (
                    <p className="text-slate-500 text-sm">No bids placed yet.</p>
                  ) : (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 text-xs text-slate-500 pb-2 border-b border-slate-700">
                        <span>Bidder</span><span className="text-center">Amount</span><span className="text-right">Time</span>
                      </div>
                      {fakeBids(bidItem).map((b, i) => (
                        <div key={i} className={`grid grid-cols-3 text-sm py-2.5 px-3 rounded-lg ${
                          i === 0 ? 'bg-indigo-500/10 border border-indigo-500/20' : 'bg-slate-700/30'
                        }`}>
                          <span className="text-slate-300 flex items-center gap-1">
                            {i === 0 && <span className="text-yellow-400">👑</span>} {b.bidder}
                          </span>
                          <span className={`text-center font-semibold ${i === 0 ? 'text-indigo-400' : 'text-slate-300'}`}>
                            ₹{b.amount.toLocaleString()}
                          </span>
                          <span className="text-right text-slate-500 text-xs">{b.time}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── WINNERS TAB ── */}
        {tab === 'winners' && (
          <div className="space-y-4">
            {winners.length === 0 ? (
              <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-12 text-center text-slate-500 backdrop-blur">
                No auctions have ended yet.
              </div>
            ) : (
              winners.map(item => (
                <div key={item.id} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5 backdrop-blur flex items-center gap-5">
                  <span className="text-4xl">{item.image}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-semibold">{item.name}</div>
                    <div className="text-slate-400 text-sm">{item.category} · {item.description}</div>
                    <div className="text-slate-500 text-xs mt-1">Ended: {new Date(item.endTime).toLocaleString()}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-yellow-400 font-bold text-lg">🏆 {item.highestBidder}</div>
                    <div className="text-emerald-400 font-semibold">₹{item.currentPrice.toLocaleString()}</div>
                    <div className="text-slate-500 text-xs">{item.totalBids} bids</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* ── ADD / EDIT MODAL ── */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowForm(false)}>
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-white font-bold text-lg">{editId ? 'Edit Item' : 'Add New Item'}</h2>
                <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center">✕</button>
              </div>

              {formErr && <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg px-4 py-2 mb-4 text-sm">{formErr}</div>}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Image upload */}
                <div>
                  <label className="block text-slate-400 text-xs mb-1.5">Upload Image from Device</label>
                  <input
                    type="file" accept="image/*"
                    onChange={e => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      const reader = new FileReader()
                      reader.onload = ev => setForm(prev => ({ ...prev, imageFile: ev.target?.result as string, imageUrl: '' }))
                      reader.readAsDataURL(file)
                    }}
                    className="w-full bg-slate-900/60 border border-slate-600 rounded-xl px-4 py-2.5 text-slate-400 focus:outline-none focus:border-indigo-500 transition text-sm file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:text-white file:text-xs file:cursor-pointer"
                  />
                </div>

                {/* OR divider */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-slate-700" />
                  <span className="text-slate-500 text-xs">OR</span>
                  <div className="flex-1 h-px bg-slate-700" />
                </div>

                {/* Image URL input */}
                <div>
                  <label className="block text-slate-400 text-xs mb-1.5">Image URL <span className="text-slate-600">(Wikipedia / Imgur / Unsplash direct links)</span></label>
                  <input
                    type="text" placeholder="https://upload.wikimedia.org/... or https://i.imgur.com/..."
                    value={form.imageUrl}
                    onChange={e => setForm(prev => ({ ...prev, imageUrl: e.target.value, imageFile: '' }))}
                    className="w-full bg-slate-900/60 border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition text-sm"
                  />
                </div>

                {/* Preview */}
                {(form.imageFile || form.imageUrl) && (
                  <div className="rounded-xl overflow-hidden h-36 bg-slate-700/40 flex items-center justify-center relative">
                    <img
                      src={form.imageFile || form.imageUrl} alt="preview"
                      className="h-full w-full object-cover"
                      onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                    />
                    <button type="button"
                      onClick={() => setForm(prev => ({ ...prev, imageFile: '', imageUrl: '' }))}
                      className="absolute top-2 right-2 bg-red-500/80 hover:bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center">
                      ✕
                    </button>
                  </div>
                )}

                {/* Emoji fallback picker */}
                <div>
                  <label className="block text-slate-400 text-xs mb-2">Fallback Icon (used if no image URL)</label>
                  <div className="flex flex-wrap gap-2">
                    {EMOJIS.map(e => (
                      <button type="button" key={e} onClick={() => setForm(f => ({ ...f, image: e }))}
                        className={`w-9 h-9 rounded-lg text-xl flex items-center justify-center transition ${
                          form.image === e ? 'bg-indigo-600 ring-2 ring-indigo-400' : 'bg-slate-700 hover:bg-slate-600'
                        }`}>{e}</button>
                    ))}
                  </div>
                </div>

                {[
                  { label: 'Item Name *',    key: 'name',        type: 'text',   placeholder: 'e.g. Antique Clock' },
                  { label: 'Description',    key: 'description', type: 'text',   placeholder: 'Short description' },
                  { label: 'Category *',     key: 'category',    type: 'text',   placeholder: 'e.g. Timepieces' },
                  { label: 'Condition',      key: 'condition',   type: 'text',   placeholder: 'e.g. Pre-owned' },
                  { label: 'Seller *',       key: 'seller',      type: 'text',   placeholder: 'Seller name' },
                  { label: 'Start Price ₹ *',key: 'startPrice',  type: 'number', placeholder: '4000' },
                  { label: 'Current Price ₹',key: 'currentPrice',type: 'number', placeholder: 'Leave blank = start price' },
                  { label: 'Auction Duration (hours)',key: 'endHours', type: 'number', placeholder: '24' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-slate-400 text-xs mb-1.5">{f.label}</label>
                    <input
                      type={f.type} placeholder={f.placeholder}
                      value={form[f.key as keyof typeof form]}
                      onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                      className="w-full bg-slate-900/60 border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition text-sm"
                    />
                  </div>
                ))}

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)}
                    className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 py-2.5 rounded-xl text-sm transition">
                    Cancel
                  </button>
                  <button type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl text-sm font-semibold transition">
                    {editId ? 'Save Changes' : 'Add Item'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
