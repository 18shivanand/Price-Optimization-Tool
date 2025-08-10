import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

export default function Register() {
  const nav = useNavigate()
  const [first_name, setFirst] = useState('')
  const [last_name, setLast] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('' )
  const [roles, setRoles] = useState<string[]>([])
  const [error, setError] = useState('')

  const toggleRole = (r: string) => setRoles(prev => prev.includes(r) ? prev.filter(x => x!==r) : [...prev, r])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const res = await fetch('/api/auth/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ first_name, last_name, email, password, roles })
    })
    const data = await res.json()
    if (!res.ok) { setError(data.message || 'Register failed'); return }
    // Simulate email verify via query param shortcut we exposed
    await fetch(`/api/auth/verify?email=${encodeURIComponent(email)}`)
    nav('/login')
  }

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <h2>Register</h2>
      {error && <div style={{ color: '#ef4444', marginBottom: 8 }}>{error}</div>}
      <form onSubmit={submit} className="grid">
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="input" style={{ flex: 1 }} placeholder="First name" value={first_name} onChange={e => setFirst(e.target.value)} />
          <input className="input" style={{ flex: 1 }} placeholder="Last name" value={last_name} onChange={e => setLast(e.target.value)} />
        </div>
        <input className="input" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
        <div>
          <label className="label">Select roles (admin, buyer, supplier, or custom)</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['admin','buyer','supplier'].map(r => (
              <label key={r} className="switch" style={{ padding: '6px 12px' }}>
                <input type="checkbox" checked={roles.includes(r)} onChange={() => toggleRole(r)} />
                <span style={{ textTransform: 'capitalize' }}>{r}</span>
              </label>
            ))}
          </div>
        </div>
        <button className="btn btn-primary" type="submit">Create account</button>
      </form>
      <p style={{ marginTop: 12 }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  )
}


