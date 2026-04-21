import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:8000'

const emailRe = /^[\w.-]+@[\w.-]+\.\w+$/

export default function LoginPage() {
  const navigate = useNavigate()
  const [isRegister, setIsRegister] = useState(false)
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirm: '', role: 'user',
  })

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  // ── client-side validation ──────────────────────────────────
  const validate = (): string => {
    if (!form.email || !form.password) return 'Email and password are required'
    if (!emailRe.test(form.email))     return 'Invalid email format'
    if (isRegister) {
      if (!form.name.trim())           return 'Name is required'
      if (form.password.length < 6)    return 'Password must be at least 6 characters'
      if (form.password !== form.confirm) return 'Passwords do not match'
    }
    return ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const err = validate()
    if (err) { setError(err); return }

    setLoading(true)
    try {
      const endpoint = isRegister ? '/register' : '/login'
      const body = isRegister
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password }

      const res  = await fetch(`http://localhost:3000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()

      if (!res.ok || data.error) { 
        setError(data.error || 'Login failed'); 
        return; 
      }

      localStorage.setItem('auction_token', data.token)
      localStorage.setItem('auction_user', JSON.stringify(data.user))
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard')

    } catch {
      setError('Server offline - using local mode');
      // Simplified local fallback for demo
      const newUser = {
        id: Date.now(),
        name: form.name || form.email.split('@')[0],
        email: form.email,
        role: form.role
      };
      localStorage.setItem('auction_token', 'local-token');
      localStorage.setItem('auction_user', JSON.stringify(newUser));
      navigate(form.role === 'admin' ? '/admin' : '/dashboard');
    } finally {
      // Backend offline — use localStorage as user store
      const stored: Record<string, { name: string; email: string; password: string; role: string }> =
        JSON.parse(localStorage.getItem('local_users') || '{}')

      // Seed default admin into local store if not present
      if (!stored['admin@bidvault.com']) {
        stored['admin@bidvault.com'] = { name: 'Admin', email: 'admin@bidvault.com', password: 'admin123', role: 'admin' }
        localStorage.setItem('local_users', JSON.stringify(stored))
      }

      if (isRegister) {
        if (stored[form.email.toLowerCase()]) {
          setError('Email already registered'); return
        }
        const newUser = { name: form.name, email: form.email.toLowerCase(), password: form.password, role: form.role }
        stored[form.email.toLowerCase()] = newUser
        localStorage.setItem('local_users', JSON.stringify(stored))
        localStorage.setItem('auction_token', 'local-token')
        localStorage.setItem('auction_user', JSON.stringify({ id: Date.now(), name: newUser.name, email: newUser.email, role: newUser.role }))
        navigate(form.role === 'admin' ? '/admin' : '/dashboard')
      } else {
        const found = stored[form.email.toLowerCase()]
        if (!found)                          { setError('Invalid credentials'); return }
        if (found.password !== form.password) { setError('Invalid credentials'); return }
        if (found.role !== form.role)         { setError(`This account is not registered as ${form.role}`); return }
        localStorage.setItem('auction_token', 'local-token')
        localStorage.setItem('auction_user', JSON.stringify({ id: 0, name: found.name, email: found.email, role: found.role }))
        navigate(found.role === 'admin' ? '/admin' : '/dashboard')
      }
    } finally {
      setLoading(false)
    }
  }

  const inputCls = 'w-full bg-slate-900/60 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm'
  const labelCls = 'block text-sm text-slate-400 mb-1.5'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-600 rounded-full opacity-10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-600 rounded-full opacity-10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-500/30">
            <span className="text-3xl">🔨</span>
          </div>
          <h1 className="text-3xl font-bold text-white">BidVault</h1>
          <p className="text-slate-400 mt-1">Online Auction Platform</p>
        </div>

        <div className="bg-slate-800/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-semibold text-white mb-6">
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h2>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg px-4 py-3 mb-4 text-sm flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Role selector */}
            <div>
              <label className={labelCls}>Login as</label>
              <div className="grid grid-cols-2 gap-2">
                {(['user', 'admin'] as const).map(r => (
                  <button type="button" key={r} onClick={() => set('role', r)}
                    className={`py-2.5 rounded-xl text-sm font-medium border transition flex items-center justify-center gap-2 ${
                      form.role === r
                        ? r === 'admin'
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                          : 'bg-indigo-600/30 border-indigo-500/40 text-indigo-300'
                        : 'bg-slate-700/40 border-slate-600 text-slate-400 hover:text-white'
                    }`}>
                    {r === 'admin' ? '🛡️ Admin' : '👤 User'}
                  </button>
                ))}
              </div>
            </div>

            {/* Name (register only) */}
            {isRegister && (
              <div>
                <label className={labelCls}>Full Name</label>
                <input type="text" placeholder="John Doe" value={form.name}
                  onChange={e => set('name', e.target.value)} className={inputCls} />
              </div>
            )}

            {/* Email */}
            <div>
              <label className={labelCls}>Email</label>
              <input type="email" placeholder="you@example.com" value={form.email}
                onChange={e => set('email', e.target.value)} className={inputCls} />
            </div>

            {/* Password */}
            <div>
              <label className={labelCls}>Password</label>
              <input type="password" placeholder="••••••••" value={form.password}
                onChange={e => set('password', e.target.value)} className={inputCls} />
            </div>

            {/* Confirm password (register only) */}
            {isRegister && (
              <div>
                <label className={labelCls}>Confirm Password</label>
                <input type="password" placeholder="••••••••" value={form.confirm}
                  onChange={e => set('confirm', e.target.value)} className={inputCls} />
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-500/20 mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  {isRegister ? 'Creating...' : 'Signing in...'}
                </span>
              ) : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-6">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button onClick={() => { setIsRegister(!isRegister); setError('') }}
              className="text-indigo-400 hover:text-indigo-300 font-medium transition">
              {isRegister ? 'Sign In' : 'Register'}
            </button>
          </p>
        </div>

        <p className="text-center text-slate-500 text-xs mt-4">
          Register with any email · Select your role (Admin or User)
        </p>
      </div>
    </div>
  )
}
