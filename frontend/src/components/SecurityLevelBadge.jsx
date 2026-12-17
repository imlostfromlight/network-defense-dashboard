const colors = {
  1: 'bg-gray-100 text-gray-700 border-gray-300',
  2: 'bg-blue-100 text-blue-700 border-blue-300',
  3: 'bg-orange-100 text-orange-700 border-orange-300',
  4: 'bg-red-100 text-red-700 border-red-300',
}

const labels = { 1: 'Viewer', 2: 'Analyst', 3: 'Admin', 4: 'Super Admin' }

export default function SecurityLevelBadge({ level, showLabel = true }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-semibold ${colors[level] || colors[1]}`}>
      <span>L{level}</span>
      {showLabel && <span>· {labels[level]}</span>}
    </span>
  )
}
