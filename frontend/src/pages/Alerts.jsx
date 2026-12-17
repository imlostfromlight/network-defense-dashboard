import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

const severityColors = {
  1: 'text-gray-400 border-gray-600',
  2: 'text-yellow-400 border-yellow-700',
  3: 'text-orange-400 border-orange-700',
  4: 'text-red-400 border-red-700',
}

const severityBg = {
  1: 'bg-gray-900',
  2: 'bg-yellow-900/10',
  3: 'bg-orange-900/10',
  4: 'bg-red-900/10',
}

export default function Alerts() {
  const { user } = useAuth()
  const [alerts, setAlerts] = useState([])
  const [filter, setFilter] = useState('active')
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchAlerts() }, [filter])

  async function fetchAlerts() {
    setLoading(true)
    try {
      const resolved = filter === 'resolved' ? 'true' : filter === 'active' ? 'false' : ''
      const params = resolved !== '' ? { resolved } : {}
      const { data } = await api.get('/alerts/', { params })
      setAlerts(data)
    } finally {
      setLoading(false)
    }
  }

  async function resolve(id) {
    await api.post(`/alerts/${id}/resolve/`)
    fetchAlerts()
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Alerts</h1>
          <p className="text-gray-500 text-sm">Security events visible at your clearance level</p>
        </div>
        <div className="flex gap-2">
          {['active', 'resolved', 'all'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded text-xs font-medium capitalize transition-colors
                ${filter === f ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500 text-sm">Loading...</p>
      ) : alerts.length === 0 ? (
        <p className="text-gray-600 text-sm">No alerts found.</p>
      ) : (
        <div className="space-y-2">
          {alerts.map(alert => (
            <div key={alert.id} className={`border border-gray-800 rounded-lg px-4 py-3 ${severityBg[alert.severity]}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-bold border rounded px-1.5 py-0.5 ${severityColors[alert.severity]}`}>
                      {alert.severity_label}
                    </span>
                    {alert.resolved && (
                      <span className="text-xs text-green-500 border border-green-800 rounded px-1.5 py-0.5">Resolved</span>
                    )}
                  </div>
                  <p className="text-white text-sm font-medium">{alert.title}</p>
                  <p className="text-gray-400 text-xs mt-1">{alert.description}</p>
                  <div className="flex gap-3 mt-2 text-xs text-gray-600">
                    {alert.zone_name && <span>Zone: {alert.zone_name}</span>}
                    {alert.device_name && <span>Device: {alert.device_name}</span>}
                    <span>{new Date(alert.created_at).toLocaleString()}</span>
                  </div>
                  {alert.resolved && alert.resolved_by_username && (
                    <p className="text-xs text-gray-600 mt-1">
                      Resolved by {alert.resolved_by_username} · {new Date(alert.resolved_at).toLocaleString()}
                    </p>
                  )}
                </div>
                {!alert.resolved && user?.security_level >= 2 && (
                  <button
                    onClick={() => resolve(alert.id)}
                    className="text-xs bg-green-900/40 border border-green-700 text-green-400 hover:bg-green-900/70 px-2 py-1 rounded transition-colors shrink-0"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
