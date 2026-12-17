import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

const zoneTypeColors = {
  public: 'bg-gray-700 text-gray-200',
  dmz: 'bg-yellow-900/60 text-yellow-300',
  internal: 'bg-blue-900/60 text-blue-300',
  restricted: 'bg-red-900/60 text-red-300',
}

export default function Zones() {
  const { user } = useAuth()
  const [zones, setZones] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', zone_type: 'internal', description: '', ip_range: '', min_clearance: 1 })
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchZones() }, [])

  async function fetchZones() {
    setLoading(true)
    try {
      const { data } = await api.get('/zones/')
      setZones(data)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/zones/', form)
      setShowForm(false)
      setForm({ name: '', zone_type: 'internal', description: '', ip_range: '', min_clearance: 1 })
      fetchZones()
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this zone?')) return
    await api.delete(`/zones/${id}/`)
    fetchZones()
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Network Zones</h1>
          <p className="text-gray-500 text-sm">Zones visible at your clearance level (L{user?.security_level})</p>
        </div>
        {user?.security_level >= 3 && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-3 py-1.5 rounded transition-colors"
          >
            {showForm ? 'Cancel' : '+ Add Zone'}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-3">
          <h2 className="text-white text-sm font-medium">New Zone</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-400 text-xs block mb-1">Name</label>
              <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Type</label>
              <select value={form.zone_type} onChange={e => setForm({...form, zone_type: e.target.value})}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
                <option value="public">Public</option>
                <option value="dmz">DMZ</option>
                <option value="internal">Internal</option>
                <option value="restricted">Restricted</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">IP Range</label>
              <input value={form.ip_range} onChange={e => setForm({...form, ip_range: e.target.value})}
                placeholder="192.168.1.0/24"
                className="w-full bg-gray-800 border border-gray-700 text-white rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Min Clearance Level</label>
              <select value={form.min_clearance} onChange={e => setForm({...form, min_clearance: Number(e.target.value)})}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
                <option value={1}>1 - Viewer</option>
                <option value={2}>2 - Analyst</option>
                <option value={3}>3 - Admin</option>
                <option value={4}>4 - Super Admin</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-gray-400 text-xs block mb-1">Description</label>
            <input value={form.description} onChange={e => setForm({...form, description: e.target.value})}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
          <button disabled={saving} className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm px-4 py-1.5 rounded">
            {saving ? 'Saving...' : 'Create Zone'}
          </button>
        </form>
      )}

      {loading ? <p className="text-gray-500 text-sm">Loading...</p> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {zones.map(zone => (
            <div key={zone.id} className="bg-gray-900 border border-gray-800 rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-white font-medium text-sm">{zone.name}</p>
                  <p className="text-gray-500 text-xs">{zone.ip_range}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded font-medium capitalize ${zoneTypeColors[zone.zone_type]}`}>
                  {zone.zone_type}
                </span>
              </div>
              {zone.description && <p className="text-gray-500 text-xs mb-3">{zone.description}</p>}
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span>{zone.device_count} devices · {zone.active_alerts} alerts</span>
                <span className="text-gray-600">Min L{zone.min_clearance}</span>
              </div>
              {user?.security_level >= 3 && (
                <button onClick={() => handleDelete(zone.id)}
                  className="mt-2 text-xs text-red-600 hover:text-red-400 transition-colors">
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
