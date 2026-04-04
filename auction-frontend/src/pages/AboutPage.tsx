import Layout from '../components/Layout'

const TEAM = [
  { name: 'Khushi', emoji: '🙎‍♀️' },
  { name: 'Kruthi', emoji: '👩‍💻'},
  { name: 'Dhamini', emoji: '👨‍🔧' },
  { name: 'Sneha',emoji: '👩‍⚖️' },
]

const VALUES = [
  { icon: '🔒', title: 'Trust & Safety', desc: 'Every auction is verified. Every seller is vetted. Your money is always protected.' },
  { icon: '⚡', title: 'Real-time Bidding', desc: 'Live WebSocket connections ensure you never miss a bid update.' },
  { icon: '🌍', title: 'Pan-India Reach', desc: 'Connecting buyers and sellers from every corner of India.' },
  { icon: '💳', title: 'Secure Payments', desc: 'Powered by Razorpay with 256-bit SSL encryption on every transaction.' },
]

export default function AboutPage() {
  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-12">

        {/* Hero */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-500/30">
            <span className="text-3xl">🔨</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">About BidVault</h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            India's most trusted online auction platform — where rare finds meet fair prices, and every bid tells a story.
          </p>
        </div>

        {/* Mission */}
        <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/20 border border-indigo-500/20 rounded-3xl p-8">
          <h2 className="text-white font-bold text-2xl mb-3">Our Mission</h2>
          <p className="text-slate-300 text-lg leading-relaxed">
            We believe everyone deserves access to exclusive items at fair prices. BidVault democratizes auctions —
            from vintage collectibles to the latest electronics — making the thrill of winning accessible to all.
          </p>
          <div className="grid grid-cols-3 gap-6 mt-8">
            {[['2021', 'Founded'], ['50K+', 'Users'], ['₹100Cr+', 'Transacted']].map(([val, label]) => (
              <div key={label} className="text-center">
                <div className="text-3xl font-bold text-indigo-400">{val}</div>
                <div className="text-slate-400 text-sm mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Values */}
        <div>
          <h2 className="text-white font-bold text-2xl mb-6 text-center">What We Stand For</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VALUES.map(v => (
              <div key={v.title} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
                <div className="text-3xl mb-3">{v.icon}</div>
                <h3 className="text-white font-semibold text-lg mb-2">{v.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div>
          <h2 className="text-white font-bold text-2xl mb-6 text-center">Meet the Team</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {TEAM.map(t => (
              <div key={t.name} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5 text-center backdrop-blur hover:border-indigo-500/30 transition">
                <div className="text-4xl mb-3">{t.emoji}</div>
                <div className="text-white font-semibold text-sm">{t.name}</div>
                <div className="text-indigo-400 text-xs mt-0.5">{t.role}</div>
                <div className="text-slate-500 text-xs mt-2 leading-relaxed">{t.desc}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </Layout>
  )
}
