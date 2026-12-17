import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, minLevel = 1 }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-950">
        <div className="text-gray-400 text-sm">Loading...</div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  if (user.security_level < minLevel) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-950">
        <div className="text-center">
          <p className="text-red-400 text-lg font-semibold">Access Denied</p>
          <p className="text-gray-500 text-sm mt-1">
            This page requires security level {minLevel}. Your level: {user.security_level}
          </p>
        </div>
      </div>
    )
  }

  return children
}
