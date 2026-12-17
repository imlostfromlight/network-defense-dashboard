import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import SecurityLevelBadge from './SecurityLevelBadge'

const navItems = [
  { to: '/',           label: 'Dashboard',  minLevel: 1 },
  { to: '/alerts',     label: 'Alerts',     minLevel: 1 },
  { to: '/zones',      label: 'Zones',      minLevel: 1 },
  { to: '/devices',    label: 'Devices',    minLevel: 1 },
  { to: '/simulation', label: 'Simulation', minLevel: 3 },
  { to: '/users',      label: 'Users',      minLevel: 4 },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <aside className="w-56 min-h-screen bg-gray-900 border-r border-gray-800 flex flex-col">
      <div className="px-4 py-5 border-b border-gray-800">
        <p className="text-white font-bold text-sm tracking-wide uppercase">Corp Network Def</p>
      </div>

      <nav className="flex-1 py-4 space-y-0.5 px-2">
        {navItems.map(({ to, label, minLevel }) => {
          const locked = user?.security_level < minLevel
          return (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2 rounded text-sm font-medium transition-colors
                ${locked ? 'text-gray-600 cursor-not-allowed pointer-events-none' :
                  isActive ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`
              }
              onClick={(e) => locked && e.preventDefault()}
            >
              <span>{label}</span>
              {locked && <span className="text-xs text-gray-600">L{minLevel}</span>}
            </NavLink>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-gray-800">
        <div className="mb-3">
          <p className="text-white text-sm font-medium">{user?.username}</p>
          <p className="text-gray-500 text-xs">{user?.department || 'No department'}</p>
          <div className="mt-1">
            <SecurityLevelBadge level={user?.security_level} />
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left text-xs text-gray-500 hover:text-red-400 transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  )
}
