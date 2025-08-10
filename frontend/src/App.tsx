import { Outlet, Link, useLocation } from 'react-router-dom'
import { useEffect, useMemo, useState, useRef } from 'react'

export default function App() {
  const { pathname } = useLocation()
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const roles = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('roles') || '[]') as string[] : []
  const [displayName, setDisplayName] = useState('')
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    async function fetchName() {
      if (!token) { setDisplayName(''); return }
      try {
        const res = await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        if (res.ok) {
          const data = await res.json()
          const name = [data.first_name, data.last_name].filter(Boolean).join(' ')
          if (name) { setDisplayName(name); return }
        }
        // Fallback: decode JWT claims
        const tok = token
        if (tok.includes('.')) {
          const base64Url = tok.split('.')[1]
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
          const padded = base64 + '==='.slice((base64.length + 3) % 4)
          const payload = JSON.parse(atob(padded))
          const name = [payload.first_name, payload.last_name].filter(Boolean).join(' ')
          setDisplayName(name || '')
        }
      } catch { setDisplayName('') }
    }
    fetchName()
  }, [token])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node) &&
          userRef.current && !userRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const onLogout = () => { localStorage.removeItem('token'); localStorage.removeItem('roles'); window.location.href = '/login' }
  const isAdmin = roles.includes('admin')

  return (
    <div style={{ fontFamily: 'Inter, system-ui, Arial' }}>
      <div className="appbar">
        <Link to="/" className="brand-compact">Price Optimization Tool</Link>
        <div className="right">
          {!token ? <>
            <Link to="/login">Login</Link>
            {' '}|{' '}
            <Link to="/register">Register</Link>
          </> : (
            <div className="user" ref={userRef} onClick={() => setOpen(v => !v)}>
              <div className="name">Welcome, <span className="highlight">{displayName || 'User'}</span></div>
              <div className="avatar">👤</div>
              {open && (
                <div className="menu" ref={menuRef} onClick={e => e.stopPropagation()}>
                  {isAdmin && (
                    <Link to="/admin" className="item" onClick={() => setOpen(false)}>
                      Admin Panel
                    </Link>
                  )}
                  <button className="item" onClick={() => { setOpen(false); onLogout() }}>Logout</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <Outlet />
    </div>
  )
}
