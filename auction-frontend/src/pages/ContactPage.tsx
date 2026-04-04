import { useState } from 'react'
import Layout from '../components/Layout'

const FAQS = [
  { q: 'How do I place a bid?', a: 'Go to Live Auctions, click "Place Bid" on any item, enter your amount (must be higher than current bid), and confirm.' },
  { q: 'What happens when I win?', a: 'You\'ll see a payment modal automatically. Complete payment via Razorpay to claim your item.' },
  { q: 'Can I return a won item?', a: 'Yes! Go to My Items → select your item → click "Return Item" and provide a reason. Returns are processed within 7 days.' },
  { q: 'How do I resell my item?', a: 'In My Items, click "List for Resale" to put it back in the marketplace, or "Sell to Someone" to transfer directly.' },
  { q: 'Is my payment secure?', a: 'Absolutely. All payments are processed by Razorpay with 256-bit SSL encryption. We never store card details.' },
]

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) return
    setLoading(true)
    setTimeout(() => { setLoading(false); setSent(true) }, 1500)
  }

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
        <div>
          <h1 className="text-2xl font-bold text-white">Contact Us</h1>
          <p className="text-slate-400 mt-1">We're here to help. Reach out anytime.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contact Form */}
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
            <h2 className="text-white font-semibold text-lg mb-5">Send a Message</h2>

            {sent ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-4">✅</div>
                <h3 className="text-white font-bold text-xl mb-2">Message Sent!</h3>
                <p className="text-slate-400 text-sm">We'll get back to you within 24 hours.</p>
                <button onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }) }}
                  className="mt-4 text-indigo-400 hover:text-indigo-300 text-sm transition">Send another message</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 text-xs mb-1.5 block">Name</label>
                    <input type="text" placeholder="Your name" value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 outline-none transition text-sm" />
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1.5 block">Email</label>
                    <input type="email" placeholder="your@email.com" value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 outline-none transition text-sm" />
                  </div>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1.5 block">Subject</label>
                  <select value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-600 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-white outline-none transition text-sm">
                    <option value="">Select a topic</option>
                    <option>Bidding Issue</option>
                    <option>Payment Problem</option>
                    <option>Return Request</option>
                    <option>Account Issue</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1.5 block">Message</label>
                  <textarea rows={4} placeholder="Describe your issue or question..."
                    value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none transition text-sm resize-none" />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2">
                  {loading ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Sending...</> : '✉️ Send Message'}
                </button>
              </form>
            )}
          </div>

          {/* Contact Info + FAQ */}
          <div className="space-y-5">
            {/* Info Cards */}
            {[
              { icon: '📧', title: 'Email Support', value: 'support@bidvault.in', sub: 'Response within 24 hours' },
              { icon: '📞', title: 'Phone Support', value: '+91 98765 43210', sub: 'Mon–Sat, 9AM–6PM IST' },
              { icon: '💬', title: 'Live Chat', value: 'Available on platform', sub: 'Instant response during business hours' },
            ].map(c => (
              <div key={c.title} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-4 flex items-center gap-4 backdrop-blur">
                <div className="w-10 h-10 bg-indigo-600/20 border border-indigo-500/20 rounded-xl flex items-center justify-center text-xl flex-shrink-0">{c.icon}</div>
                <div>
                  <div className="text-white font-medium text-sm">{c.title}</div>
                  <div className="text-indigo-400 text-sm">{c.value}</div>
                  <div className="text-slate-500 text-xs">{c.sub}</div>
                </div>
              </div>
            ))}

            {/* FAQ */}
            <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5 backdrop-blur">
              <h3 className="text-white font-semibold mb-4">Frequently Asked Questions</h3>
              <div className="space-y-3">
                {FAQS.map((f, i) => (
                  <details key={i} className="group">
                    <summary className="text-slate-300 text-sm cursor-pointer hover:text-white transition list-none flex items-center justify-between py-2 border-b border-slate-700/50">
                      {f.q}
                      <span className="text-slate-500 group-open:rotate-180 transition-transform">▾</span>
                    </summary>
                    <p className="text-slate-400 text-xs mt-2 pb-2 leading-relaxed">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
