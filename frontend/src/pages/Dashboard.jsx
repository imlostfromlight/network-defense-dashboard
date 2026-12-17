import { useEffect, useState } from 'react'
import api from '../api/axios'

const threatColors = {
  1: { bar: 'bg-green-500',  text: 'text-green-400',  border: 'border-green-700',  bg: 'bg-green-900/30'  },
  2: { bar: 'bg-yellow-500', text: 'text-yellow-400', border: 'border-yellow-700', bg: 'bg-yellow-900/30' },
  3: { bar: 'bg-orange-500', text: 'text-orange-400', border: 'border-orange-700', bg: 'bg-orange-900/30' },
  4: { bar: 'bg-red-500',    text: 'text-red-400',    border: 'border-red-700',    bg: 'bg-red-900/30'    },
}

const severityColors = {
  1: 'text-gray-400',
  2: 'text-yellow-400',
  3: 'text-orange-400',
  4: 'text-red-400',
}

function StatCard({ label, value, sub, color = 'text-white' }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      <p className="text-gray-500 text-xs mb-1">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      {sub && <p className="text-gray-600 text-xs mt-0.5">{sub}</p>}
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/').then(r => setData(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-gray-500 text-sm p-6">Loading...</div>
  if (!data) return <div className="text-red-400 text-sm p-6">Failed to load dashboard.</div>

  const tc = threatColors[data.threat_level] || threatColors[1]

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-white text-xl font-semibold">Dashboard</h1>
        <p className="text-gray-500 text-sm">Network security overview</p>
      </div>

      {/* Threat level */}
      <div className={`border rounded-lg p-4 ${tc.border} ${tc.bg}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-300 text-sm font-medium">Threat Level</span>
          <span className={`text-lg font-bold ${tc.text}`}>{data.threat_label}</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${tc.bar}`}
            style={{ width: `${(data.threat_level / 4) * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-600 mt-1">
          <span>Normal</span><span>Elevated</span><span>High</span><span>Critical</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Zones" value={data.total_zones} />
        <StatCard label="Devices" value={data.total_devices} sub={`${data.online_devices} online`} />
        <StatCard
          label="Compromised"
          value={data.compromised_devices}
          color={data.compromised_devices > 0 ? 'text-red-400' : 'text-white'}
        />
        <StatCard
          label="Active Alerts"
          value={data.active_alerts}
          sub={`${data.critical_alerts} critical · ${data.high_alerts} high`}
          color={data.active_alerts > 0 ? 'text-yellow-400' : 'text-white'}
        />
      </div>

      {/* Recent alerts */}
      <div>
        <h2 className="text-gray-300 text-sm font-medium mb-3">Recent Active Alerts</h2>
        {data.recent_alerts.length === 0 ? (
          <p className="text-gray-600 text-sm">No active alerts.</p>
        ) : (
          <div className="space-y-2">
            {data.recent_alerts.map(alert => (
              <div key={alert.id} className="bg-gray-900 border border-gray-800 rounded-lg px-4 py-3 flex items-start justify-between">
                <div>
                  <p className="text-white text-sm font-medium">{alert.title}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{alert.zone_name} · {new Date(alert.created_at).toLocaleString()}</p>
                </div>
                <span className={`text-xs font-semibold ${severityColors[alert.severity]}`}>
                  {alert.severity_label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
