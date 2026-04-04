import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Auction } from '../store'
import { addOwnedItem } from '../store'

type Props = {
  auction: Auction
  userName: string
  userEmail: string
  onClose: () => void
}

type Step = 'confirm' | 'pay' | 'processing' | 'success' | 'failed'
type Method = 'card' | 'upi' | 'netbanking'

export default function StripeModal({ auction, userName, userEmail, onClose }: Props) {
  const navigate    = useNavigate()
  const [step,      setStep]      = useState<Step>('confirm')
  const [method,    setMethod]    = useState<Method>('card')
  const [paymentId, setPaymentId] = useState('')
  const [error,     setError]     = useState('')
  const [card,      setCard]      = useState({ number: '', expiry: '', cvv: '', name: '' })
  const [upi,       setUpi]       = useState('')
  const [bank,      setBank]      = useState('sbi')

  const gst   = Math.round(auction.currentPrice * 0.18)
  const total = auction.currentPrice + gst

  const fmtCard   = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
  const fmtExpiry = (v: string) => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length >= 3 ? `${d.slice(0,2)}/${d.slice(2)}` : d }

  const validate = () => {
    if (method === 'card') {
      if (card.number.replace(/\s/g,'').length < 16) return 'Enter a valid 16-digit card number'
      if (card.expiry.length < 5)  return 'Enter a valid expiry date'
      if (card.cvv.length < 3)     return 'Enter a valid CVV'
      if (!card.name.trim())       return 'Enter cardholder name'
    }
    if (method === 'upi' && !upi.includes('@')) return 'Enter a valid UPI ID (e.g. name@upi)'
    return ''
  }

  const handlePay = () => {
    const err = validate()
    if (err) { setError(err); return }
    setError('')
    setStep('processing')
    setTimeout(() => {
      const pid = 'pay_' + Math.random().toString(36).slice(2, 14).toUpperCase()
      setPaymentId(pid)
      addOwnedItem(auction, total)  // saves to localStorage + fires owned_items_updated
      setStep('success')
    }, 2000)
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={step === 'confirm' ? onClose : undefined}>
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>

        {/* SUCCESS */}
        {step === 'success' && (
          <div className="p-8 text-center">
            <div className="w-20 h-20 bg-emerald-500/10 border-2 border-emerald-500/40 rounded-full flex items-center justify-center mx-auto mb-5">
              <svg className="w-10 h-10 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-white font-bold text-2xl mb-1">Payment Successful!</h2>
            <p className="text-slate-400 text-sm mb-1">You won <span className="text-white font-semibold">{auction.name}</span></p>
            <p className="text-emerald-400 font-bold text-2xl mb-5">₹{total.toLocaleString()}</p>
            <div className="bg-slate-700/50 rounded-xl p-4 mb-6 text-left space-y-2">
              <Row label="Payment ID"  value={<span className="font-mono text-indigo-400 text-xs">{paymentId}</span>} />
              <Row label="Item"        value={auction.name} />
              <Row label="Amount Paid" value={`₹${total.toLocaleString()}`} />
              <Row label="Status"      value={<span className="text-emerald-400 font-semibold">✓ Confirmed</span>} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => { onClose(); navigate('/status') }}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-semibold transition">
                📦 View My Items
              </button>
              <button onClick={() => { onClose(); navigate('/profile') }}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 py-3 rounded-xl font-medium transition">
                👤 My Profile
              </button>
            </div>
          </div>
        )}

        {/* PROCESSING */}
        {step === 'processing' && (
          <div className="p-10 text-center">
            <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-5" />
            <h2 className="text-white font-bold text-xl mb-2">Processing Payment…</h2>
            <p className="text-slate-400 text-sm">Please do not close this window</p>
          </div>
        )}

        {/* FAILED */}
        {step === 'failed' && (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-red-500/10 border-2 border-red-500/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl text-red-400">✕</span>
            </div>
            <h2 className="text-white font-bold text-xl mb-2">Payment Failed</h2>
            <p className="text-slate-400 text-sm mb-6">Something went wrong. Please try again.</p>
            <div className="flex gap-3">
              <button onClick={() => setStep('pay')}  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-semibold transition">Retry</button>
              <button onClick={onClose}               className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 py-3 rounded-xl font-medium transition">Cancel</button>
            </div>
          </div>
        )}

        {/* CONFIRM */}
        {step === 'confirm' && (
          <>
            <div className="flex items-center justify-between p-6 border-b border-slate-700">
              <div>
                <h2 className="text-white font-bold text-lg">🎉 You Won!</h2>
                <p className="text-slate-400 text-sm mt-0.5">Complete payment to claim your item</p>
              </div>
              <button onClick={onClose} className="text-slate-400 hover:text-white w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-700 transition text-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-slate-700/40 rounded-xl p-4 flex items-center gap-4">
                <span className="text-4xl">{auction.image}</span>
                <div>
                  <div className="text-white font-semibold">{auction.name}</div>
                  <div className="text-slate-400 text-sm">{auction.description}</div>
                </div>
              </div>
              <div className="bg-slate-700/30 rounded-xl p-4 space-y-2.5">
                <Row label="Winning Bid" value={`₹${auction.currentPrice.toLocaleString()}`} />
                <Row label="GST (18%)"   value={`₹${gst.toLocaleString()}`} />
                <div className="border-t border-slate-600 pt-2.5 flex justify-between font-bold">
                  <span className="text-white">Total Payable</span>
                  <span className="text-indigo-400 text-lg">₹{total.toLocaleString()}</span>
                </div>
              </div>
              <button onClick={() => setStep('pay')}
                className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white py-3.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-3 shadow-lg shadow-indigo-500/20">
                💳 Pay ₹{total.toLocaleString()}
              </button>
              <p className="text-center text-slate-500 text-xs">🔒 256-bit SSL · Secure Payment</p>
            </div>
          </>
        )}

        {/* PAYMENT FORM */}
        {step === 'pay' && (
          <>
            <div className="bg-indigo-700 rounded-t-2xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">💳</span>
                <div>
                  <div className="text-white font-bold text-sm">BidVault · Secure Checkout</div>
                  <div className="text-indigo-200 text-xs">₹{total.toLocaleString()}</div>
                </div>
              </div>
              <button onClick={() => setStep('confirm')} className="text-indigo-200 hover:text-white transition text-xl">✕</button>
            </div>

            <div className="p-5 space-y-4">
              {/* Billing info */}
              <div className="bg-slate-700/40 rounded-xl p-3 flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-sm text-white font-bold">
                  {userName?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div className="text-white text-sm font-medium">{userName}</div>
                  <div className="text-slate-400 text-xs">{userEmail}</div>
                </div>
              </div>

              {/* Method Tabs */}
              <div className="flex bg-slate-700/50 rounded-xl p-1 gap-1">
                {(['card','upi','netbanking'] as Method[]).map(m => (
                  <button key={m} onClick={() => { setMethod(m); setError('') }}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold transition ${method === m ? 'bg-slate-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}>
                    {m === 'card' ? '💳 Card' : m === 'upi' ? '📲 UPI' : '🏦 Net Banking'}
                  </button>
                ))}
              </div>

              {/* Card Form */}
              {method === 'card' && (
                <div className="space-y-3">
                  <div>
                    <label className="text-slate-400 text-xs mb-1.5 block">Card Number</label>
                    <input type="text" inputMode="numeric" placeholder="1234 5678 9012 3456"
                      value={card.number} maxLength={19}
                      onChange={e => setCard({...card, number: fmtCard(e.target.value)})}
                      className="w-full bg-slate-900 border border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none transition font-mono tracking-widest" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-400 text-xs mb-1.5 block">Expiry</label>
                      <input type="text" placeholder="MM/YY" value={card.expiry} maxLength={5}
                        onChange={e => setCard({...card, expiry: fmtExpiry(e.target.value)})}
                        className="w-full bg-slate-900 border border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none transition font-mono" />
                    </div>
                    <div>
                      <label className="text-slate-400 text-xs mb-1.5 block">CVV</label>
                      <input type="password" placeholder="•••" value={card.cvv} maxLength={4}
                        onChange={e => setCard({...card, cvv: e.target.value.replace(/\D/g,'')})}
                        className="w-full bg-slate-900 border border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none transition font-mono" />
                    </div>
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1.5 block">Cardholder Name</label>
                    <input type="text" placeholder="Name on card" value={card.name}
                      onChange={e => setCard({...card, name: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none transition" />
                  </div>
                  <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-4 py-3 text-xs text-indigo-300">
                    💡 Test card: <span className="font-mono">4111 1111 1111 1111</span> · 12/26 · 123
                  </div>
                </div>
              )}

              {/* UPI Form */}
              {method === 'upi' && (
                <div className="space-y-3">
                  <div>
                    <label className="text-slate-400 text-xs mb-1.5 block">UPI ID</label>
                    <input type="text" placeholder="yourname@upi" value={upi}
                      onChange={e => { setUpi(e.target.value); setError('') }}
                      className="w-full bg-slate-900 border border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none transition" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {['@okaxis','@ybl','@paytm'].map(s => (
                      <button key={s} onClick={() => setUpi(u => u.split('@')[0] + s)}
                        className="bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs py-2 rounded-lg transition border border-slate-600">{s}</button>
                    ))}
                  </div>
                  <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-4 py-3 text-xs text-indigo-300">
                    💡 Test UPI: <span className="font-mono">success@upi</span>
                  </div>
                </div>
              )}

              {/* Net Banking */}
              {method === 'netbanking' && (
                <div className="space-y-3">
                  <label className="text-slate-400 text-xs block">Select Bank</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[{id:'sbi',name:'SBI'},{id:'hdfc',name:'HDFC'},{id:'icici',name:'ICICI'},{id:'axis',name:'Axis'},{id:'kotak',name:'Kotak'},{id:'pnb',name:'PNB'}].map(b => (
                      <button key={b.id} onClick={() => setBank(b.id)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm transition ${bank === b.id ? 'bg-indigo-600/20 border-indigo-500/50 text-white' : 'bg-slate-700/40 border-slate-600/50 text-slate-300 hover:border-slate-500'}`}>
                        🏦 {b.name} {bank === b.id && <span className="ml-auto text-indigo-400 text-xs">✓</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm">⚠ {error}</div>
              )}

              <button onClick={handlePay}
                className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20 text-sm">
                Pay ₹{total.toLocaleString()} Now
              </button>
              <p className="text-center text-slate-500 text-xs">🔒 Demo mode · No real money charged</p>
            </div>
          </>
        )}

      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-slate-400">{label}</span>
      <span className="text-white">{value}</span>
    </div>
  )
}
