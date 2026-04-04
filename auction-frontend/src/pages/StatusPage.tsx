import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { getOwnedItems, returnItem, listForResell, markResold, type OwnedItem } from '../store'

type ModalType = 'return' | 'resell' | 'resell-to' | null

function ResellReturnModal({
  item, type, onClose, onDone
}: { item: OwnedItem; type: ModalType; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState('')
  const [price, setPrice] = useState(item.pricePaid)
  const [buyer, setBuyer] = useState('')
  const [step, setStep] = useState<'form' | 'confirm' | 'done'>('form')

  const handleReturn = () => {
    if (!reason.trim()) return
    setStep('confirm')
  }
  const handleReturnConfirm = () => {
    returnItem(item.id, reason)
    setStep('done')
    setTimeout(onDone, 1500)
  }

  const handleResell = () => {
    if (price <= 0) return
    listForResell(item.id, price)
    setStep('done')
    setTimeout(onDone, 1500)
  }

  const handleResellTo = () => {
    if (!buyer.trim()) return
    markResold(item.id, buyer)
    setStep('done')
    setTimeout(onDone, 1500)
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>

        {step === 'done' ? (
          <div className="p-8 text-center">
            <div className="text-5xl mb-4">{type === 'return' ? '↩️' : '✅'}</div>
            <h2 className="text-white font-bold text-xl mb-2">
              {type === 'return' ? 'Return Initiated!' : type === 'resell' ? 'Listed for Resale!' : 'Sold Successfully!'}
            </h2>
            <p className="text-slate-400 text-sm">
              {type === 'return' ? 'Your return request has been submitted.' :
               type === 'resell' ? `${item.name} is now listed at ₹${price.toLocaleString()}` :
               `${item.name} sold to ${buyer}`}
            </p>
          </div>
        ) : step === 'confirm' ? (
          <div className="p-6">
            <h2 className="text-white font-bold text-lg mb-2">⚠️ Confirm Return</h2>
            <p className="text-slate-400 text-sm mb-4">Are you sure you want to return <span className="text-white font-medium">{item.name}</span>?</p>
            <div className="bg-slate-700/40 rounded-xl p-3 mb-4 text-sm text-slate-300">Reason: {reason}</div>
            <div className="flex gap-3">
              <button onClick={() => setStep('form')} className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 py-2.5 rounded-xl transition">Back</button>
              <button onClick={handleReturnConfirm} className="flex-1 bg-red-600 hover:bg-red-500 text-white py-2.5 rounded-xl font-semibold transition">Confirm Return</button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between p-5 border-b border-slate-700">
              <div>
                <h2 className="text-white font-bold">
                  {type === 'return' ? '↩️ Return Item' : type === 'resell' ? '🔄 List for Resale' : '💸 Sell to Someone'}
                </h2>
                <p className="text-slate-400 text-xs mt-0.5">{item.name}</p>
              </div>
              <button onClick={onClose} className="text-slate-400 hover:text-white w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-700 transition">✕</button>
            </div>

            <div className="p-5 space-y-4">
              {/* Item preview */}
              <div className="flex items-center gap-3 bg-slate-700/40 rounded-xl p-3">
                <span className="text-3xl">{item.image}</span>
                <div>
                  <div className="text-white text-sm font-medium">{item.name}</div>
                  <div className="text-slate-400 text-xs">Paid: ₹{item.pricePaid.toLocaleString()}</div>
                </div>
              </div>

              {type === 'return' && (
                <>
                  <div>
                    <label className="text-slate-400 text-xs mb-1.5 block">Reason for Return</label>
                    <textarea
                      rows={3} placeholder="Describe why you want to return this item..."
                      value={reason} onChange={e => setReason(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-600 focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none transition text-sm resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {['Item damaged', 'Not as described', 'Wrong item', 'Changed mind'].map(r => (
                      <button key={r} onClick={() => setReason(r)}
                        className={`text-xs py-2 px-3 rounded-lg border transition ${reason === r ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-slate-700/40 border-slate-600 text-slate-400 hover:text-white'}`}>
                        {r}
                      </button>
                    ))}
                  </div>
                  <button onClick={handleReturn} disabled={!reason.trim()}
                    className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white py-3 rounded-xl font-semibold transition">
                    Request Return
                  </button>
                </>
              )}

              {type === 'resell' && (
                <>
                  <div>
                    <label className="text-slate-400 text-xs mb-1.5 block">Your Resell Price</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">₹</span>
                      <input type="number" value={price} onChange={e => setPrice(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-8 pr-4 py-3 text-white font-bold outline-none transition" />
                    </div>
                    <p className="text-slate-500 text-xs mt-1">You paid ₹{item.pricePaid.toLocaleString()} · {price > item.pricePaid ? `+₹${(price - item.pricePaid).toLocaleString()} profit` : price < item.pricePaid ? `-₹${(item.pricePaid - price).toLocaleString()} loss` : 'Break even'}</p>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-300">
                    🔄 This item will be listed in the auction marketplace for other users to bid on.
                  </div>
                  <button onClick={handleResell} className="w-full bg-amber-600 hover:bg-amber-500 text-white py-3 rounded-xl font-semibold transition">
                    List for Resale at ₹{price.toLocaleString()}
                  </button>
                </>
              )}

              {type === 'resell-to' && (
                <>
                  <div>
                    <label className="text-slate-400 text-xs mb-1.5 block">Buyer's Name / Username</label>
                    <input type="text" placeholder="Enter buyer name..."
                      value={buyer} onChange={e => setBuyer(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none transition" />
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1.5 block">Sale Price</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">₹</span>
                      <input type="number" value={price} onChange={e => setPrice(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl pl-8 pr-4 py-3 text-white font-bold outline-none transition" />
                    </div>
                  </div>
                  <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3 text-xs text-purple-300">
                    💸 This will directly transfer ownership to the specified buyer on this platform.
                  </div>
                  <button onClick={handleResellTo} disabled={!buyer.trim()}
                    className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white py-3 rounded-xl font-semibold transition">
                    Sell to {buyer || 'Buyer'}
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const statusConfig = {
  owned:     { label: 'Owned',     color: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400', icon: '📦' },
  returned:  { label: 'Returned',  color: 'bg-slate-600/30 border-slate-600/30 text-slate-400',       icon: '↩️' },
  reselling: { label: 'Reselling', color: 'bg-amber-500/10 border-amber-500/20 text-amber-400',       icon: '🔄' },
  resold:    { label: 'Resold',    color: 'bg-purple-500/10 border-purple-500/20 text-purple-400',    icon: '💸' },
}

export default function StatusPage() {
  const [items, setItems] = useState<OwnedItem[]>([])
  const [modal, setModal] = useState<{ item: OwnedItem; type: ModalType } | null>(null)
  const [tab, setTab] = useState<'all' | OwnedItem['status']>('all')

  const refresh = () => setItems(getOwnedItems())
  useEffect(() => {
    refresh()
    window.addEventListener('owned_items_updated', refresh)
    return () => window.removeEventListener('owned_items_updated', refresh)
  }, [])

  const filtered = tab === 'all' ? items : items.filter(i => i.status === tab)
  const counts = {
    all: items.length,
    owned: items.filter(i => i.status === 'owned').length,
    reselling: items.filter(i => i.status === 'reselling').length,
    returned: items.filter(i => i.status === 'returned').length,
    resold: items.filter(i => i.status === 'resold').length,
  }

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">My Items</h1>
          <p className="text-slate-400 mt-1">Manage your won auctions — return, resell, or transfer</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {(['all', 'owned', 'reselling', 'returned', 'resold'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition capitalize ${tab === t ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}>
              {t === 'all' ? 'All' : statusConfig[t].icon + ' ' + statusConfig[t].label} ({counts[t]})
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-12 text-center">
            <div className="text-5xl mb-4">📭</div>
            <h3 className="text-white font-semibold text-lg mb-2">No items here</h3>
            <p className="text-slate-400 text-sm">
              {tab === 'all' ? 'Win an auction to see your items here.' : `No ${tab} items yet.`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(item => {
              const cfg = statusConfig[item.status]
              return (
                <div key={item.id} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5 backdrop-blur">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-slate-700 rounded-xl flex items-center justify-center text-3xl flex-shrink-0">
                      {item.image}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                          <h3 className="text-white font-semibold">{item.name}</h3>
                          <p className="text-slate-400 text-xs mt-0.5">{item.description}</p>
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${cfg.color}`}>
                          {cfg.icon} {cfg.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-4 mt-3 text-sm">
                        <div><span className="text-slate-400 text-xs">Paid</span><div className="text-white font-semibold">₹{item.pricePaid.toLocaleString()}</div></div>
                        <div><span className="text-slate-400 text-xs">Category</span><div className="text-white">{item.category}</div></div>
                        <div><span className="text-slate-400 text-xs">Purchased</span><div className="text-white">{new Date(item.purchasedAt).toLocaleDateString('en-IN')}</div></div>
                        {item.resellPrice && <div><span className="text-slate-400 text-xs">Resell Price</span><div className="text-amber-400 font-semibold">₹{item.resellPrice.toLocaleString()}</div></div>}
                        {item.resoldTo && <div><span className="text-slate-400 text-xs">Sold To</span><div className="text-purple-400">{item.resoldTo}</div></div>}
                        {item.returnReason && <div><span className="text-slate-400 text-xs">Return Reason</span><div className="text-slate-300">{item.returnReason}</div></div>}
                      </div>

                      {/* Actions */}
                      {item.status === 'owned' && (
                        <div className="flex flex-wrap gap-2 mt-4">
                          <button onClick={() => setModal({ item, type: 'resell' })}
                            className="bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/30 text-amber-400 text-xs px-4 py-2 rounded-lg transition font-medium">
                            🔄 List for Resale
                          </button>
                          <button onClick={() => setModal({ item, type: 'resell-to' })}
                            className="bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-400 text-xs px-4 py-2 rounded-lg transition font-medium">
                            💸 Sell to Someone
                          </button>
                          <button onClick={() => setModal({ item, type: 'return' })}
                            className="bg-red-600/10 hover:bg-red-600/20 border border-red-500/20 text-red-400 text-xs px-4 py-2 rounded-lg transition font-medium">
                            ↩️ Return Item
                          </button>
                        </div>
                      )}
                      {item.status === 'reselling' && (
                        <div className="flex flex-wrap gap-2 mt-4">
                          <button onClick={() => setModal({ item, type: 'resell-to' })}
                            className="bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-400 text-xs px-4 py-2 rounded-lg transition font-medium">
                            💸 Mark as Sold
                          </button>
                          <button onClick={() => setModal({ item, type: 'return' })}
                            className="bg-red-600/10 hover:bg-red-600/20 border border-red-500/20 text-red-400 text-xs px-4 py-2 rounded-lg transition font-medium">
                            ↩️ Return Instead
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {modal && (
        <ResellReturnModal
          item={modal.item} type={modal.type}
          onClose={() => setModal(null)}
          onDone={() => { setModal(null); refresh() }}
        />
      )}
    </Layout>
  )
}
