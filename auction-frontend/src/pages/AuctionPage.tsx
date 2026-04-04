import { useState, useEffect, useRef, useCallback } from 'react'
import Layout from '../components/Layout'
import AuctionCard from '../components/AuctionCard'
import BidModal from '../components/BidModal'
import StripeModal from '../components/StripeModal'
import { AUCTIONS, getAuctions, type Auction } from '../store'

export type { Auction }

const API = 'http://localhost:3000'
const WS  = 'ws://localhost:3000'

export default function AuctionPage() {
  const [auctions,        setAuctions]        = useState<Auction[]>(() => getAuctions())
  const [selectedAuction, setSelectedAuction] = useState<Auction | null>(null)
  const [showBidModal,    setShowBidModal]    = useState(false)
  const [showPayModal,    setShowPayModal]    = useState(false)
  const [wonAuction,      setWonAuction]      = useState<Auction | null>(null)
  const [wsStatus,        setWsStatus]        = useState<'connecting'|'connected'|'disconnected'>('connecting')
  const [dbOnline,        setDbOnline]        = useState(false)
  const [liveFeed,        setLiveFeed]        = useState<string[]>([])
  const [filter,          setFilter]          = useState('All')
  const [endedResults,    setEndedResults]    = useState<Record<number, string>>({})
  const wsRef      = useRef<WebSocket | null>(null)
  const wsRetryRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const user = JSON.parse(localStorage.getItem('auction_user') || '{}')

  // ── sync when admin makes changes ─────────────────────────
  useEffect(() => {
    const sync = () => setAuctions(getAuctions())
    window.addEventListener('admin_items_updated', sync)
    return () => window.removeEventListener('admin_items_updated', sync)
  }, [])

  // ── try to load from backend, silently fall back to local ───
  useEffect(() => {
    fetch(`${API}/auctions`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((data: Auction[]) => { setAuctions(data); setDbOnline(true) })
      .catch(() => { setAuctions(getAuctions()); setDbOnline(false) })

    fetch(`${API}/live-feed`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((rows: { message: string }[]) => setLiveFeed(rows.map(r => r.message)))
      .catch(() => {})
  }, [])

  // ── WebSocket — only connect once, no spam retry ─────────────
  const connectWS = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return
    try {
      const ws = new WebSocket(WS)
      wsRef.current = ws
      ws.onopen  = () => { setWsStatus('connected'); setDbOnline(true) }
      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data)
          if (data.type === 'history') {
            setLiveFeed(data.feed.map((f: { message: string }) => f.message))
          }
          if (data.type === 'bid') {
            setAuctions(prev => prev.map(a =>
              a.id === data.auctionId
                ? { ...a, currentPrice: data.amount, highestBidder: data.bidder, totalBids: a.totalBids + 1 }
                : a
            ))
            setLiveFeed(prev => [data.message || `🔨 ${data.bidder} bid ₹${Number(data.amount).toLocaleString('en-IN')} on ${data.item}`, ...prev.slice(0, 19)])
          }
        } catch { /* ignore */ }
      }
      ws.onclose = () => {
        setWsStatus('disconnected')
        // retry after 5s, only once
        if (wsRetryRef.current) clearTimeout(wsRetryRef.current)
        wsRetryRef.current = setTimeout(connectWS, 5000)
      }
      ws.onerror = () => ws.close()
    } catch {
      setWsStatus('disconnected')
    }
  }, [])

  useEffect(() => {
    connectWS()
    return () => {
      wsRef.current?.close()
      if (wsRetryRef.current) clearTimeout(wsRetryRef.current)
    }
  }, [connectWS])

  // ── simulate live bids locally (always runs) ─────────────────
  useEffect(() => {
    const names = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Kiran', 'Raj', 'Deepa', 'Vikram']
    const interval = setInterval(() => {
      setAuctions(prev => {
        const live = prev.filter(a => a.endTime > Date.now() && a.highestBidder !== user.name)
        if (!live.length) return prev
        const auction  = live[Math.floor(Math.random() * live.length)]
        const bidder   = names[Math.floor(Math.random() * names.length)]
        const newPrice = auction.currentPrice + Math.floor(Math.random() * 5000) + 500
        const msg      = `🔨 ${bidder} bid ₹${newPrice.toLocaleString('en-IN')} on ${auction.name}`
        setLiveFeed(f => [msg, ...f.slice(0, 19)])
        return prev.map(a => a.id === auction.id
          ? { ...a, currentPrice: newPrice, highestBidder: bidder, totalBids: a.totalBids + 1 }
          : a)
      })
    }, 4000)
    return () => clearInterval(interval)
  }, [user.name])

  // ── place bid ────────────────────────────────────────────────
  const handleBid = async (auction: Auction, amount: number) => {
    const bidderName = user.name || 'You'
    setAuctions(prev => prev.map(a =>
      a.id === auction.id
        ? { ...a, currentPrice: amount, highestBidder: bidderName, totalBids: a.totalBids + 1 }
        : a
    ))
    setLiveFeed(prev => [`✅ You bid ₹${amount.toLocaleString('en-IN')} on ${auction.name}`, ...prev.slice(0, 19)])
    setShowBidModal(false)

    if (dbOnline) {
      try {
        await fetch(`${API}/bids`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ auction_id: auction.id, user_name: bidderName, amount, auction_name: auction.name, auction_image: auction.image }),
        })
      } catch { /* backend went offline, keep local update */ }
    }
  }

  // ── auction end ──────────────────────────────────────────────
  const handleAuctionEnd = useCallback((auctionId: number) => {
    setAuctions(prev => {
      const ended = prev.find(a => a.id === auctionId)
      if (!ended) return prev
      if (ended.highestBidder === user.name) {
        setWonAuction(ended)
        setShowPayModal(true)
      } else {
        setEndedResults(r => ({ ...r, [auctionId]: ended.highestBidder }))
      }
      return prev
    })
  }, [user.name])

  const categories = ['All', ...Array.from(new Set(getAuctions().map(a => a.category)))]
  const filtered   = filter === 'All' ? auctions : auctions.filter(a => a.category === filter)

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Live Auctions 🔴</h1>
            <p className="text-slate-400 mt-1">{auctions.length} auctions running now</p>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium ${
            wsStatus === 'connected'   ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
            wsStatus === 'connecting'  ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                                        'bg-slate-700/50 border-slate-600/50 text-slate-400'
          }`}>
            <span className={`w-2 h-2 rounded-full ${
              wsStatus === 'connected'  ? 'bg-emerald-400 animate-pulse' :
              wsStatus === 'connecting' ? 'bg-amber-400 animate-pulse' : 'bg-slate-500'
            }`} />
            {wsStatus === 'connected' ? 'Live Connected' : wsStatus === 'connecting' ? 'Connecting…' : 'Live (Local)'}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">

          {/* Auction Grid */}
          <div className="xl:col-span-3">
            <div className="flex gap-2 flex-wrap mb-6">
              {categories.map(cat => (
                <button key={cat} onClick={() => setFilter(cat)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                    filter === cat ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                  }`}>
                  {cat}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(auction => (
                <AuctionCard
                  key={auction.id}
                  auction={auction}
                  currentUser={user.name}
                  onBid={() => { setSelectedAuction(auction); setShowBidModal(true) }}
                  onEnd={() => handleAuctionEnd(auction.id)}
                  endedWinner={endedResults[auction.id]}
                />
              ))}
            </div>
          </div>

          {/* Live Feed */}
          <div className="xl:col-span-1">
            <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5 backdrop-blur sticky top-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <h3 className="text-white font-semibold text-sm">Live Feed</h3>
                </div>
                <span className="text-slate-500 text-xs">{liveFeed.length} events</span>
              </div>
              <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                {liveFeed.length === 0 ? (
                  <p className="text-slate-500 text-sm">Waiting for bids…</p>
                ) : (
                  liveFeed.map((msg, i) => (
                    <div key={i} className={`text-xs py-2 px-3 rounded-lg border transition-all ${
                      i === 0 ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300' : 'bg-slate-700/30 border-slate-700/30 text-slate-400'
                    }`}>
                      {msg}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>
      </div>

      {showBidModal && selectedAuction && (
        <BidModal
          auction={selectedAuction}
          userName={user.name}
          onBid={handleBid}
          onClose={() => setShowBidModal(false)}
        />
      )}
      {showPayModal && wonAuction && (
        <StripeModal
          auction={wonAuction}
          userName={user.name}
          userEmail={user.email}
          onClose={() => { setShowPayModal(false); setWonAuction(null) }}
        />
      )}
    </Layout>
  )
}
