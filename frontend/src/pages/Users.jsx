import { useEffect, useState } from 'react'
import api from '../api/axios'
import SecurityLevelBadge from '../components/SecurityLevelBadge'

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ username: '', email: '', password: '', first_name: '', last_name: '', security_level: 1, department: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { fetchUsers() }, [])

  async function fetchUsers() {
    setLoading(true)
    try {
      const { data } = await api.get('/users/')
      setUsers(data)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await api.post('/users/', form)
      setShowForm(false)
      setForm({ username: '', email: '', password: '', first_name: '', last_name: '', security_level: 1, department: '' })
      fetchUsers()
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Error'))
    } finally {
      setSaving(false)
    }
  }

  async function changeLevel(id, security_level) {
    await api.patch(`/users/${id}/`, { security_level: Number(security_level) })
    fetchUsers()
  }

  async function toggleActive(id, is_active) {
    await api.patch(`/users/${id}/`, { is_active: !is_active })
    fetchUsers()
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">User Management</h1>
          <p className="text-gray-500 text-sm">Manage accounts and security clearances</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-3 py-1.5 rounded transition-colors"
        >
          {showForm ? 'Cancel' : '+ Add User'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-3">
          <h2 className="text-white text-sm font-medium">New User</h2>
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <div className="grid grid-cols-2 gap-3">
            {[
              { key: 'username', label: 'Username', required: true },
              { key: 'email', label: 'Email', type: 'email' },
              { key: 'password', label: 'Password', type: 'password', required: true },
              { key: 'department', label: 'Department' },
              { key: 'first_name', label: 'First Name' },
              { key: 'last_name', label: 'Last Name' },
            ].map(({ key, label, type = 'text', required }) => (
              <div key={key}>
                <label className="text-gray-400 text-xs block mb-1">{label}</label>
                <input
                  type={type}
                  required={required}
                  value={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            ))}
          </div>
          <div>
            <label className="text-gray-400 text-xs block mb-1">Security Level</label>
            <select
              value={form.security_level}
              onChange={e => setForm({ ...form, security_level: Number(e.target.value) })}
              className="bg-gray-800 border border-gray-700 text-white rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value={1}>1 - Viewer</option>
              <option value={2}>2 - Analyst</option>
              <option value={3}>3 - Admin</option>
              <option value={4}>4 - Super Admin</option>
            </select>
          </div>
          <button disabled={saving} className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm px-4 py-1.5 rounded">
            {saving ? 'Creating...' : 'Create User'}
          </button>
        </form>
      )}

      {loading ? <p className="text-gray-500 text-sm">Loading...</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 text-xs border-b border-gray-800">
                <th className="pb-2 font-medium">User</th>
                <th className="pb-2 font-medium">Department</th>
                <th className="pb-2 font-medium">Clearance</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Change Level</th>
                <th className="pb-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {users.map(u => (
                <tr key={u.id}>
                  <td className="py-3">
                    <p className="text-white font-medium">{u.username}</p>
                    <p className="text-gray-600 text-xs">{u.email}</p>
                  </td>
                  <td className="py-3 text-gray-400">{u.department || '—'}</td>
                  <td className="py-3"><SecurityLevelBadge level={u.security_level} /></td>
                  <td className="py-3">
                    <span className={u.is_active ? 'text-green-400 text-xs' : 'text-gray-600 text-xs'}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3">
                    <select
                      value={u.security_level}
                      onChange={e => changeLevel(u.id, e.target.value)}
                      className="bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-0.5 text-xs focus:outline-none"
                    >
                      <option value={1}>L1 Viewer</option>
                      <option value={2}>L2 Analyst</option>
                      <option value={3}>L3 Admin</option>
                      <option value={4}>L4 Super Admin</option>
                    </select>
                  </td>
                  <td className="py-3">
                    <button
                      onClick={() => toggleActive(u.id, u.is_active)}
                      className="text-xs text-gray-500 hover:text-yellow-400 transition-colors"
                    >
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
