import { useEffect, useState } from 'react'
import api from '../api/axios'

const colorMap = {
  blue:   { card: 'border-blue-800 bg-blue-900/10',   badge: 'bg-blue-900/50 text-blue-300',   btn: 'bg-blue-700 hover:bg-blue-600' },
  yellow: { card: 'border-yellow-800 bg-yellow-900/10', badge: 'bg-yellow-900/50 text-yellow-300', btn: 'bg-yellow-700 hover:bg-yellow-600' },
  orange: { card: 'border-orange-800 bg-orange-900/10', badge: 'bg-orange-900/50 text-orange-300', btn: 'bg-orange-700 hover:bg-orange-600' },
  red:    { card: 'border-red-800 bg-red-900/10',     badge: 'bg-red-900/50 text-red-300',     btn: 'bg-red-700 hover:bg-red-600' },
}

const severityLabel = { 1: 'Low', 2: 'Medium', 3: 'High', 4: 'Critical' }
const severityColor = { 1: 'text-gray-400', 2: 'text-yellow-400', 3: 'text-orange-400', 4: 'text-red-400' }

export default function Simulation() {
  const [scenarios, setScenarios] = useState([])
  const [zones, setZones] = useState([])
  const [history, setHistory] = useState([])
  const [selected, setSelected] = useState(null)
  const [zoneId, setZoneId] = useState('')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState(null)
  const [tab, setTab] = useState('scenarios')

  useEffect(() => {
    api.get('/simulation/scenarios/').then(r => setScenarios(r.data))
    api.get('/zones/').then(r => setZones(r.data))
    fetchHistory()
  }, [])

  async function fetchHistory() {
    const { data } = await api.get('/simulation/history/')
    setHistory(data)
  }

  async function launch() {
    if (!selected) return
    setRunning(true)
    setResult(null)
    try {
      const { data } = await api.post('/simulation/run/', {
        scenario_id: selected.id,
        zone_id: zoneId || null,
      })
      setResult(data)
      fetchHistory()
    } catch (err) {
      setResult({ error: err.response?.data?.detail || 'Failed to run simulation.' })
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-white text-xl font-semibold">Attack Simulation</h1>
        <p className="text-gray-500 text-sm">Launch simulated attack scenarios to test detection and response</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-800 pb-0">
        {['scenarios', 'history'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`pb-2 px-1 text-sm font-medium capitalize border-b-2 transition-colors
              ${tab === t ? 'border-indigo-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'scenarios' && (
        <div className="space-y-6">
          {/* Scenario picker */}
          <div className="grid gap-3 sm:grid-cols-2">
            {scenarios.map(s => {
              const c = colorMap[s.color] || colorMap.blue
              const isSelected = selected?.id === s.id
              return (
                <button key={s.id} onClick={() => { setSelected(s); setResult(null) }}
                  className={`text-left border rounded-lg p-4 transition-all
                    ${isSelected ? `${c.card} ring-1 ring-offset-0 ring-indigo-500` : 'border-gray-800 bg-gray-900 hover:border-gray-700'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-white font-medium text-sm">{s.name}</p>
                    <span className={`text-xs px-2 py-0.5 rounded font-medium ${c.badge}`}>
                      {s.phases.length} phases
                    </span>
                  </div>
                  <p className="text-gray-500 text-xs">{s.description}</p>
                  <div className="flex gap-1.5 mt-3 flex-wrap">
                    {s.phases.map((p, i) => (
                      <span key={i} className={`text-xs ${severityColor[p.severity]}`}>
                        {severityLabel[p.severity]}
                      </span>
                    )).reduce((acc, el, i) => i === 0 ? [el] : [...acc, <span key={`sep-${i}`} className="text-gray-700 text-xs">→</span>, el], [])}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Launch panel */}
          {selected && (
            <div className="bg-gray-900 border border-gray-700 rounded-lg p-5 space-y-4">
              <h2 className="text-white font-medium">Launch: {selected.name}</h2>

              {/* Phases preview */}
              <div className="space-y-2">
                {selected.phases.map((p, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-2 h-2 rounded-full mt-1.5 ${severityColor[p.severity].replace('text-', 'bg-')}`} />
                      {i < selected.phases.length - 1 && <div className="w-px h-5 bg-gray-800 mt-1" />}
                    </div>
                    <div>
                      <p className={`text-xs font-medium ${severityColor[p.severity]}`}>
                        Phase {i + 1} · {severityLabel[p.severity]}
                        {p.compromise && <span className="ml-2 text-red-500">⚠ may compromise device</span>}
                      </p>
                      <p className="text-gray-400 text-xs">{p.title}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Zone selector */}
              <div>
                <label className="text-gray-400 text-xs block mb-1">Target Zone (optional)</label>
                <select value={zoneId} onChange={e => setZoneId(e.target.value)}
                  className="bg-gray-800 border border-gray-700 text-white rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
                  <option value="">Any zone (random)</option>
                  {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                </select>
              </div>

              <button onClick={launch} disabled={running}
                className="bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white font-medium px-5 py-2 rounded text-sm transition-colors">
                {running ? 'Running simulation...' : '⚡ Launch Attack'}
              </button>

              {/* Result */}
              {result && (
                <div className={`rounded-lg p-4 border text-sm ${result.error ? 'border-red-700 bg-red-900/20 text-red-400' : 'border-green-700 bg-green-900/20'}`}>
                  {result.error ? result.error : (
                    <div className="space-y-1">
                      <p className="text-green-400 font-medium">Simulation complete</p>
                      <p className="text-gray-300">{result.message}</p>
                      <p className="text-gray-500 text-xs">
                        Alert IDs created: {result.alert_ids?.join(', ')}
                      </p>
                      <p className="text-gray-500 text-xs mt-1">
                        Check the Alerts and Dashboard pages to see the impact.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div>
          {history.length === 0 ? (
            <p className="text-gray-600 text-sm">No simulations run yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 text-xs border-b border-gray-800">
                    <th className="pb-2 font-medium">Scenario</th>
                    <th className="pb-2 font-medium">Zone</th>
                    <th className="pb-2 font-medium">Triggered By</th>
                    <th className="pb-2 font-medium">Alerts</th>
                    <th className="pb-2 font-medium">Compromised</th>
                    <th className="pb-2 font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {history.map(run => (
                    <tr key={run.id}>
                      <td className="py-3 text-white font-medium">{run.scenario_name}</td>
                      <td className="py-3 text-gray-400">{run.target_zone_name || '—'}</td>
                      <td className="py-3 text-gray-400">{run.triggered_by_username}</td>
                      <td className="py-3 text-yellow-400">{run.alerts_created}</td>
                      <td className="py-3">
                        <span className={run.devices_compromised > 0 ? 'text-red-400' : 'text-gray-600'}>
                          {run.devices_compromised}
                        </span>
                      </td>
                      <td className="py-3 text-gray-500 text-xs">{new Date(run.started_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
