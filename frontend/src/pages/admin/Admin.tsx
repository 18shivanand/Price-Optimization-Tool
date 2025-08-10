import { useEffect, useState } from 'react'

interface User { id: number; email: string; first_name?: string; last_name?: string; is_verified: boolean; is_approved?: boolean; requested_roles?: string; roles: { name: string }[] }

export default function Admin() {
  const [items, setItems] = useState<User[]>([])
  const [error, setError] = useState('')

  const token = localStorage.getItem('token') || ''
  const isAdmin = (JSON.parse(localStorage.getItem('roles') || '[]') as string[]).includes('admin')

  const load = async () => {
    setError('')
    const res = await fetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) { setError('Forbidden or session expired'); return }
    const data = await res.json()
    setItems(data.items || [])
  }

  const verify = async (id: number) => {
    await fetch(`/api/admin/users/${id}/verify`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } })
    load()
  }

  const setRoles = async (id: number, roles: string[]) => {
    await fetch(`/api/admin/users/${id}/roles`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ roles }) })
    load()
  }

  useEffect(() => { load() }, [])

  if (!isAdmin) return <div className="container"><h2>Admin</h2><p>You must be an admin to view this page.</p></div>

  return (
    <div className="container">
      <h2>Admin — User Approvals</h2>
      {error && <div style={{ color: '#ef4444' }}>{error}</div>}
      <table className="table" style={{ marginTop: 12 }}>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Verified</th><th>Approved</th><th>Requested Roles</th><th>Roles</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {items.map(u => (
            <tr key={u.id}>
              <td>{[u.first_name, u.last_name].filter(Boolean).join(' ') || '-'}</td>
              <td>{u.email}</td>
              <td>{u.is_verified ? 'Yes' : 'No'}</td>
              <td>{u.is_approved ? 'Yes' : 'No'}</td>
              <td>{u.requested_roles || '-'}</td>
              <td>{u.roles.map(r => r.name).join(', ') || '-'}</td>
              <td style={{ display: 'flex', gap: 6 }}>
                {!u.is_verified && <button className="btn" onClick={() => verify(u.id)}>Verify</button>}
                <button className="btn btn-outline" onClick={() => setRoles(u.id, ['buyer'])}>Approve Buyer</button>
                <button className="btn btn-outline" onClick={() => setRoles(u.id, ['supplier'])}>Approve Supplier</button>
                <button className="btn btn-outline" onClick={() => setRoles(u.id, ['admin'])}>Grant Admin</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}


