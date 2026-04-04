import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { getOwnedItems } from '../store'

export default function ProfilePage() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('auction_user') || '{}'))
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: user.name || '', email: user.email || '', phone: user.phone || '', city: user.city || '' })
  const [saved, setSaved] = useState(false)
  const [owned, setOwned] = useState(getOwnedItems)

  // re-read whenever an item is won/updated
  useEffect(() => {
    const refresh = () => setOwned(getOwnedItems())
    window.addEventListener('owned_items_updated', refresh)
    return () => window.removeEventListener('owned_items_updated', refresh)
  }, [])

  const save = () => {
    const updated = { ...user, ...form }
    localStorage.setItem('auction_user', JSON.stringify(updated))
    setUser(updated)
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const stats = [
    { label: 'Items Won', value: owned.length, icon: '🏆' },
    { label: 'Currently Owned', value: owned.filter(i => i.status === 'owned').length, icon: '📦' },
    { label: 'Items Resold', value: owned.filter(i => i.status === 'resold').length, icon: '💸' },
    { label: 'Total Spent', value: `₹${owned.reduce((s, i) => s + i.pricePaid, 0).toLocaleString()}`, icon: '💰' },
  ]

  const recentActivity = owned.slice(-5).reverse().map(i => ({
    text: `Won ${i.name} for ₹${i.pricePaid.toLocaleString()}`,
    date: new Date(i.purchasedAt).toLocaleDateString('en-IN'),
    icon: '🏆',
  }))

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <h1 className="text-2xl font-bold text-white">My Profile</h1>

        {/* Profile Card */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center text-3xl text-white font-bold shadow-lg shadow-indigo-500/20">
                {user.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <h2 className="text-white font-bold text-xl">{user.name}</h2>
                <p className="text-slate-400 text-sm">{user.email}</p>
                {user.city && <p className="text-slate-500 text-xs mt-0.5">📍 {user.city}</p>}
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full" />
                  <span className="text-emerald-400 text-xs font-medium">Active Member</span>
                </div>
              </div>
            </div>
            <button onClick={() => setEditing(!editing)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition">
              {editing ? 'Cancel' : '✏️ Edit Profile'}
            </button>
          </div>

          {/* Edit Form */}
          {editing && (
            <div className="mt-6 pt-6 border-t border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { key: 'name', label: 'Full Name', placeholder: 'Your name' },
                { key: 'email', label: 'Email', placeholder: 'your@email.com' },
                { key: 'phone', label: 'Phone', placeholder: '+91 XXXXX XXXXX' },
                { key: 'city', label: 'City', placeholder: 'Mumbai, Delhi...' },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-slate-400 text-xs mb-1.5 block">{f.label}</label>
                  <input type="text" placeholder={f.placeholder}
                    value={(form as Record<string, string>)[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 outline-none transition text-sm" />
                </div>
              ))}
              <div className="sm:col-span-2">
                <button onClick={save} className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl font-semibold transition text-sm">
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {saved && (
            <div className="mt-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl px-4 py-2.5 text-sm">
              ✅ Profile updated successfully!
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(s => (
            <div key={s.label} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-4 text-center backdrop-blur">
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="text-white font-bold text-xl">{s.value}</div>
              <div className="text-slate-400 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Recent Activity */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
          <h3 className="text-white font-semibold mb-4">Recent Activity</h3>
          {recentActivity.length === 0 ? (
            <p className="text-slate-500 text-sm">No activity yet. Start bidding!</p>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((a, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-slate-700/50 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{a.icon}</span>
                    <span className="text-slate-300 text-sm">{a.text}</span>
                  </div>
                  <span className="text-slate-500 text-xs">{a.date}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Account Settings */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur">
          <h3 className="text-white font-semibold mb-4">Account Settings</h3>
          <div className="space-y-3">
            {[
              { label: 'Email Notifications', desc: 'Get notified when you are outbid', enabled: true },
              { label: 'Bid Reminders', desc: 'Reminder 5 minutes before auction ends', enabled: true },
              { label: 'Newsletter', desc: 'Weekly auction highlights', enabled: false },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between py-2">
                <div>
                  <div className="text-white text-sm font-medium">{s.label}</div>
                  <div className="text-slate-500 text-xs">{s.desc}</div>
                </div>
                <div className={`w-10 h-5 rounded-full transition-colors cursor-pointer ${s.enabled ? 'bg-indigo-600' : 'bg-slate-600'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full mt-0.5 transition-transform ${s.enabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}
