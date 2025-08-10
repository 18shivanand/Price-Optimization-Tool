import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

export default function Login() {
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const res = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await res.json()
    if (!res.ok) {
      if (data.message === 'Approval pending') {
        alert('Your account is pending admin approval. Please wait until approved to access the tool.')
      }
      setError(data.message || 'Login failed')
      return
    }
    localStorage.setItem('token', data.access_token)
    localStorage.setItem('roles', JSON.stringify(data.roles || []))
    nav('/')
  }

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <h2>Login</h2>
      {error && <div style={{ color: '#ef4444', marginBottom: 8 }}>{error}</div>}
      <form onSubmit={submit} className="grid">
        <input className="input" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
        <button className="btn btn-primary" type="submit">Login</button>
      </form>
      <p style={{ marginTop: 12 }}>
        No account? <Link to="/register">Register</Link>
      </p>
    </div>
  )
}


