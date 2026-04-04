import { useState } from 'react'
import type { Auction } from '../pages/AuctionPage'

type Props = {
  auction: Auction
  userName: string
  onBid: (auction: Auction, amount: number) => void
  onClose: () => void
}

const QUICK_INCREMENTS = [500, 1000, 5000, 10000]

export default function BidModal({ auction, userName, onBid, onClose }: Props) {
  const minBid = auction.currentPrice + 500
  const [amount, setAmount] = useState(minBid)
  const [error, setError] = useState('')

  const handleBid = () => {
    if (amount <= auction.currentPrice) {
      setError(`Bid must be more than ₹${auction.currentPrice.toLocaleString()}`)
      return
    }
    onBid(auction, amount)
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div>
            <h2 className="text-white font-bold text-lg">Place Your Bid</h2>
            <p className="text-slate-400 text-sm mt-0.5">{auction.name}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-700 transition">✕</button>
        </div>

        <div className="p-6 space-y-5">
          {/* Current Price */}
          <div className="bg-slate-700/40 rounded-xl p-4 flex justify-between items-center">
            <div>
              <div className="text-slate-400 text-xs">Current Highest Bid</div>
              <div className="text-white font-bold text-xl">₹{auction.currentPrice.toLocaleString()}</div>
            </div>
            <div className="text-right">
              <div className="text-slate-400 text-xs">By</div>
              <div className="text-indigo-400 text-sm font-medium">{auction.highestBidder}</div>
            </div>
          </div>

          {/* Quick Increments */}
          <div>
            <label className="text-slate-400 text-xs mb-2 block">Quick Add</label>
            <div className="grid grid-cols-4 gap-2">
              {QUICK_INCREMENTS.map(inc => (
                <button
                  key={inc}
                  onClick={() => setAmount(auction.currentPrice + inc)}
                  className="bg-slate-700 hover:bg-indigo-600 text-slate-300 hover:text-white text-xs py-2 rounded-lg transition border border-slate-600 hover:border-indigo-500"
                >
                  +₹{inc >= 1000 ? `${inc / 1000}K` : inc}
                </button>
              ))}
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="text-slate-400 text-xs mb-2 block">Your Bid Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
              <input
                type="number"
                value={amount}
                min={minBid}
                onChange={e => { setAmount(Number(e.target.value)); setError('') }}
                className="w-full bg-slate-900 border border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-8 pr-4 py-3 text-white text-lg font-bold outline-none transition"
              />
            </div>
            {error && <p className="text-red-400 text-xs mt-1.5">{error}</p>}
            <p className="text-slate-500 text-xs mt-1.5">Minimum bid: ₹{minBid.toLocaleString()}</p>
          </div>

          {/* Bidder */}
          <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-4 py-3">
            <div className="w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center text-xs text-white font-bold">
              {userName?.[0]?.toUpperCase()}
            </div>
            <div>
              <div className="text-white text-sm font-medium">{userName}</div>
              <div className="text-slate-400 text-xs">Bidding as</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 py-3 rounded-xl font-medium transition">
              Cancel
            </button>
            <button
              onClick={handleBid}
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-semibold transition shadow-lg shadow-indigo-500/20"
            >
              🔨 Confirm Bid
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
