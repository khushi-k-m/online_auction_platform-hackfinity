import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import LoginPage    from './pages/LoginPage'
import HomePage     from './pages/HomePage'
import OverviewPage from './pages/OverviewPage'
import Dashboard    from './pages/Dashboard'
import ItemsPage    from './pages/ItemsPage'
import AuctionPage  from './pages/AuctionPage'
import StatusPage   from './pages/StatusPage'
import ProfilePage  from './pages/ProfilePage'
import AboutPage    from './pages/AboutPage'
import ContactPage  from './pages/ContactPage'
import AdminPage    from './pages/AdminPage'

function getUser() {
  try { return JSON.parse(localStorage.getItem('auction_user') || 'null') } catch { return null }
}

// Requires any logged-in user
function Guard({ children }: { children: React.ReactNode }) {
  const user = getUser()
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

// Requires role = admin
function AdminGuard({ children }: { children: React.ReactNode }) {
  const user = getUser()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

// Requires role = user
function UserGuard({ children }: { children: React.ReactNode }) {
  const user = getUser()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'user') return <Navigate to="/admin" replace />
  return <>{children}</>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/login"     element={<LoginPage />} />

        {/* User-only routes */}
        <Route path="/home"      element={<UserGuard><HomePage /></UserGuard>} />
        <Route path="/overview"  element={<UserGuard><OverviewPage /></UserGuard>} />
        <Route path="/dashboard" element={<UserGuard><Dashboard /></UserGuard>} />
        <Route path="/items"     element={<UserGuard><ItemsPage /></UserGuard>} />
        <Route path="/auction"   element={<UserGuard><AuctionPage /></UserGuard>} />
        <Route path="/status"    element={<UserGuard><StatusPage /></UserGuard>} />
        <Route path="/profile"   element={<UserGuard><ProfilePage /></UserGuard>} />
        <Route path="/about"     element={<Guard><AboutPage /></Guard>} />
        <Route path="/contact"   element={<Guard><ContactPage /></Guard>} />

        {/* Admin-only routes */}
        <Route path="/admin"     element={<AdminGuard><AdminPage /></AdminGuard>} />

        <Route path="*"          element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
)
