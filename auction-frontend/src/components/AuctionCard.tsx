import { useState, useEffect } from 'react'
import type { Auction } from '../pages/AuctionPage'

type Props = {
  auction: Auction
  currentUser: string
  onBid: () => void
  onEnd: () => void
  endedWinner?: string
}

function useCountdown(endTime: number, onEnd: () => void) {
  const [timeLeft, setTimeLeft] = useState(Math.max(0, endTime - Date.now()))
  const [ended, setEnded] = useState(false)

  useEffect(() => {
    if (timeLeft <= 0) { setEnded(true); return }
    const t = setInterval(() => {
      const remaining = Math.max(0, endTime - Date.now())
      setTimeLeft(remaining)
      if (remaining <= 0) { clearInterval(t); setEnded(true); onEnd() }
    }, 1000)
    return () => clearInterval(t)
  }, [endTime])

  const s = Math.floor(timeLeft / 1000)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return { ended, h, m, sec, isUrgent: s < 60 }
}

export default function AuctionCard({ auction, currentUser, onBid, onEnd, endedWinner }: Props) {
  const { ended, h, m, sec, isUrgent } = useCountdown(auction.endTime, onEnd)
  const isWinning = auction.highestBidder === currentUser
  const priceIncrease = Math.round(((auction.currentPrice - auction.startPrice) / auction.startPrice) * 100)

  return (
    <div className={`bg-slate-800/60 border rounded-2xl overflow-hidden backdrop-blur transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${
      isWinning ? 'border-emerald-500/40 shadow-emerald-500/10 shadow-lg' : 'border-slate-700/50'
    }`}>
      {/* Image / Emoji */}
      <div className="bg-gradient-to-br from-slate-700 to-slate-800 h-32 flex items-center justify-center relative overflow-hidden">
        {auction.imageUrl ? (
          <img src={auction.imageUrl} alt={auction.name}
            className="w-full h-full object-cover"
            onError={e => { (e.target as HTMLImageElement).style.display='none'; (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden') }}
          />
        ) : null}
        <span className={`text-6xl ${auction.imageUrl ? 'hidden' : ''}`}>{auction.image}</span>
        {/* Badges */}
        <div className="absolute top-3 left-3">
          <span className="bg-slate-900/80 text-slate-300 text-xs px-2 py-1 rounded-full border border-slate-600/50">
            {auction.category}
          </span>
        </div>
        {!ended && (
          <div className="absolute top-3 right-3">
            <span className="flex items-center gap-1 bg-red-500/20 text-red-400 text-xs px-2 py-1 rounded-full border border-red-500/30">
              <span className="w-1.5 h-1.5 bg-red-400 rounded-full animate-pulse" />
              LIVE
            </span>
          </div>
        )}
        {isWinning && !ended && (
          <div className="absolute bottom-3 right-3">
            <span className="bg-emerald-500/20 text-emerald-400 text-xs px-2 py-1 rounded-full border border-emerald-500/30">
              🏆 Winning
            </span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-white font-semibold text-sm mb-0.5 truncate">{auction.name}</h3>
        <p className="text-slate-500 text-xs mb-3 truncate">{auction.description}</p>

        {/* Price */}
        <div className="flex items-end justify-between mb-3">
          <div>
            <div className="text-slate-400 text-xs">Current Bid</div>
            <div className="text-white font-bold text-lg">₹{auction.currentPrice.toLocaleString()}</div>
          </div>
          <div className="text-right">
            <div className="text-emerald-400 text-xs font-medium">+{priceIncrease}%</div>
            <div className="text-slate-500 text-xs">{auction.totalBids} bids</div>
          </div>
        </div>

        {/* Highest Bidder */}
        <div className="flex items-center gap-1.5 mb-3">
          <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-xs text-white">
            {auction.highestBidder[0]}
          </div>
          <span className="text-slate-400 text-xs">{auction.highestBidder}</span>
        </div>

        {/* Timer */}
        {ended ? (
          <div className="rounded-xl py-3 px-4 mb-3 bg-slate-700/40 border border-slate-600/40">
            <div className="text-center text-slate-400 text-xs mb-2">🏁 Auction Ended</div>
            {endedWinner ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center text-xs text-white font-bold">
                  {endedWinner[0]}
                </div>
                <span className="text-amber-400 text-xs font-medium">🏆 Won by {endedWinner}</span>
              </div>
            ) : isWinning ? (
              <div className="text-emerald-400 text-xs text-center font-medium">🎉 You won this auction!</div>
            ) : null}
          </div>
        ) : (
          <div className={`rounded-xl py-2 px-3 mb-3 flex items-center justify-between ${
            isUrgent ? 'bg-red-500/10 border border-red-500/20' : 'bg-slate-700/40'
          }`}>
            <span className={`text-xs ${isUrgent ? 'text-red-400' : 'text-slate-400'}`}>⏱ Time Left</span>
            <span className={`font-mono font-bold text-sm ${isUrgent ? 'countdown-flash' : 'text-white'}`}>
              {h > 0 ? `${h}h ` : ''}{String(m).padStart(2, '0')}:{String(sec).padStart(2, '0')}
            </span>
          </div>
        )}

        {/* Bid Button */}
        <button
          onClick={onBid}
          disabled={ended}
          className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all ${
            ended
              ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
              : isWinning
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white bid-pulse'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
          }`}
        >
          {ended ? 'Auction Ended' : isWinning ? '🏆 Raise Bid' : '🔨 Place Bid'}
        </button>
      </div>
    </div>
  )
}
