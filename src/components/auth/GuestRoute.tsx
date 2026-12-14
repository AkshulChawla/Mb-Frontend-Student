import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import type { ReactNode } from 'react'

interface GuestRouteProps {
  children: ReactNode
}

/**
 * Prevents authenticated students from revisiting guest-only pages (e.g. login).
 */
export function GuestRoute({ children }: GuestRouteProps) {
  const { isAuthenticated, isRestoringSession } = useAuth()

  if (isRestoringSession) {
    return null
  }

  if (isAuthenticated) {
    return <Navigate to="/student/dashboard" replace />
  }

  return children
}
