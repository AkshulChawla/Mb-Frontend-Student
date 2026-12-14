import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import type { ReactNode } from 'react'

interface ProtectedRouteProps {
  children: ReactNode
}

/**
 * Reusable guard for Student Portal routes.
 * Redirects unauthenticated users to the login page.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isRestoringSession } = useAuth()
  const location = useLocation()

  if (isRestoringSession) {
    return null
  }

  if (!isAuthenticated) {
    return (
      <Navigate to="/student/login" replace state={{ from: location.pathname }} />
    )
  }

  return children
}
