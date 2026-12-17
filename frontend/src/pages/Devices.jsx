import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

const statusColors = {
  online: 'text-green-400',
  offline: 'text-gray-500',
  compromised: 'text-red-400',
  maintenance: 'text-yellow-400',
}

const statusDot = {
  online: 'bg-green-400',
  offline: 'bg-gray-600',
  compromised: 'bg-red-400',
  maintenance: 'bg-yellow-400',
}

function ScanModal({ zones, onClose, onImported }) {
  const [cidr, setCidr] = useState('')
  const [zoneId, setZoneId] = useState('')
  const [deviceType, setDeviceType] = useState('workstation')
  const [scanning, setScanning] = useState(false)
  const [discovered, setDiscovered] = useState(null)
  const [selected, setSelected] = useState([])
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')

  async function scan() {
    setError('')
    setDiscovered(null)
    setSelected([])
    setScanning(true)
    try {
      const { data } = await api.post('/devices/scan/', { cidr })
      setDiscovered(data.discovered)
      setSelected(data.discovered.map(h => h.ip))
    } catch (err) {
      setError(err.response?.data?.detail || 'Scan failed.')
    } finally {
      setScanning(false)
    }
  }

  async function importSelected() {
    if (!zoneId) { setError('Select a zone first.'); return }
    setImporting(true)
    try {
      const hosts = discovered.filter(h => selected.includes(h.ip))
      const { data } = await api.post('/devices/import/', { hosts, zone_id: zoneId, device_type: deviceType })
      onImported(data)
      onClose()
    } catch (err) {
      setError(err.response?.data?.detail || 'Import failed.')
    } finally {
      setImporting(false)
    }
  }

  function toggleHost(ip) {
    setSelected(prev => prev.includes(ip) ? prev.filter(i => i !== ip) : [...prev, ip])
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-lg w-full max-w-lg space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-white font-semibold">Scan Network</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-lg">✕</button>
        </div>

        {error && <p className="text-red-400 text-xs bg-red-900/30 border border-red-800 rounded px-3 py-2">{error}</p>}

        <div className="flex gap-2">
          <input
            value={cidr}
            onChange={e => setCidr(e.target.value)}
            placeholder="e.g. 192.168.1.0/24"
            className="flex-1 bg-gray-800 border border-gray-700 text-white rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
          />
          <button onClick={scan} disabled={scanning || !cidr}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-4 py-2 rounded text-sm">
            {scanning ? 'Scanning...' : 'Scan'}
          </button>
        </div>

        {scanning && (
          <p className="text-gray-400 text-sm text-center py-4 animate-pulse">
            Pinging hosts in {cidr}...
          </p>
        )}

        {discovered && (
          <>
            <p className="text-gray-400 text-xs">{discovered.length} host(s) found. Select to import:</p>
            <div className="max-h-48 overflow-y-auto space-y-1 border border-gray-800 rounded p-2">
              {discovered.length === 0 && <p className="text-gray-600 text-xs text-center py-2">No live hosts found.</p>}
              {discovered.map(h => (
                <label key={h.ip} className="flex items-center gap-2 cursor-pointer hover:bg-gray-800 rounded px-2 py-1">
                  <input type="checkbox" checked={selected.includes(h.ip)} onChange={() => toggleHost(h.ip)}
                    className="accent-indigo-500" />
                  <span className="text-white text-sm font-mono">{h.ip}</span>
                  {h.hostname !== h.ip && <span className="text-gray-500 text-xs">{h.hostname}</span>}
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Assign to Zone</label>
                <select value={zoneId} onChange={e => setZoneId(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded px-2 py-1.5 text-sm focus:outline-none">
                  <option value="">Select zone...</option>
                  {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Device Type</label>
                <select value={deviceType} onChange={e => setDeviceType(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded px-2 py-1.5 text-sm focus:outline-none">
                  <option value="workstation">Workstation</option>
                  <option value="server">Server</option>
                  <option value="router">Router</option>
                  <option value="switch">Switch</option>
                  <option value="firewall">Firewall</option>
                  <option value="iot">IoT</option>
                </select>
              </div>
            </div>

            <button onClick={importSelected} disabled={importing || selected.length === 0 || !zoneId}
              className="w-full bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white font-medium py-2 rounded text-sm transition-colors">
              {importing ? 'Importing...' : `Import ${selected.length} device(s)`}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default function Devices() {
  const { user } = useAuth()
  const [devices, setDevices] = useState([])
  const [zones, setZones] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterZone, setFilterZone] = useState('')
  const [showScan, setShowScan] = useState(false)
  const [importResult, setImportResult] = useState(null)

  useEffect(() => {
    api.get('/zones/').then(r => setZones(r.data))
    fetchDevices()
  }, [])

  useEffect(() => { fetchDevices() }, [filterZone])

  async function fetchDevices() {
    setLoading(true)
    try {
      const params = filterZone ? { zone: filterZone } : {}
      const { data } = await api.get('/devices/', { params })
      setDevices(data)
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(id, status) {
    await api.patch(`/devices/${id}/`, { status })
    fetchDevices()
  }

  function handleImported(result) {
    setImportResult(result)
    fetchDevices()
  }

  return (
    <div className="p-6 space-y-4">
      {showScan && (
        <ScanModal zones={zones} onClose={() => setShowScan(false)} onImported={handleImported} />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Devices</h1>
          <p className="text-gray-500 text-sm">Network devices in accessible zones</p>
        </div>
        <div className="flex gap-2 items-center">
          <select value={filterZone} onChange={e => setFilterZone(e.target.value)}
            className="bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none">
            <option value="">All zones</option>
            {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
          </select>
          {user?.security_level >= 3 && (
            <button onClick={() => { setShowScan(true); setImportResult(null) }}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-3 py-1.5 rounded transition-colors">
              Scan Network
            </button>
          )}
        </div>
      </div>

      {importResult && (
        <div className="bg-green-900/20 border border-green-700 rounded-lg px-4 py-3 text-sm text-green-400">
          Imported {importResult.created?.length} device(s).
          {importResult.skipped?.length > 0 && ` Skipped ${importResult.skipped.length} (already exist).`}
        </div>
      )}

      {loading ? <p className="text-gray-500 text-sm">Loading...</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 text-xs border-b border-gray-800">
                <th className="pb-2 font-medium">Device</th>
                <th className="pb-2 font-medium">IP</th>
                <th className="pb-2 font-medium">Type</th>
                <th className="pb-2 font-medium">Zone</th>
                <th className="pb-2 font-medium">Status</th>
                {user?.security_level >= 3 && <th className="pb-2 font-medium">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {devices.map(device => (
                <tr key={device.id}>
                  <td className="py-3 text-white font-medium">{device.name}</td>
                  <td className="py-3 text-gray-400 font-mono text-xs">{device.ip_address}</td>
                  <td className="py-3 text-gray-400 capitalize">{device.device_type}</td>
                  <td className="py-3 text-gray-400">{device.zone_name}</td>
                  <td className="py-3">
                    <span className={`flex items-center gap-1.5 ${statusColors[device.status]}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusDot[device.status]}`} />
                      <span className="capitalize">{device.status}</span>
                    </span>
                  </td>
                  {user?.security_level >= 3 && (
                    <td className="py-3">
                      <select value={device.status} onChange={e => updateStatus(device.id, e.target.value)}
                        className="bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-0.5 text-xs focus:outline-none">
                        <option value="online">Online</option>
                        <option value="offline">Offline</option>
                        <option value="compromised">Compromised</option>
                        <option value="maintenance">Maintenance</option>
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {devices.length === 0 && <p className="text-gray-600 text-sm py-4">No devices found.</p>}
        </div>
      )}
    </div>
  )
}
