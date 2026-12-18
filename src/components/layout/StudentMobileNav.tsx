import { Link, useNavigate } from 'react-router-dom'
import { BrandLogo } from '../brand/BrandLogo'
import { Button } from '../ui/Button'
import { useAuth } from '../../context/AuthContext'
import { getStudentInitials } from '../../utils/studentInitials'
import { StudentNav } from './StudentNav'

interface StudentMobileNavProps {
  open: boolean
  onClose: () => void
}

export function StudentMobileNav({ open, onClose }: StudentMobileNavProps) {
  const { student, logout } = useAuth()
  const navigate = useNavigate()
  const displayName = student?.name ?? 'Student'
  const email = student?.email ?? ''

  if (!open) {
    return null
  }

  function handleLogout() {
    onClose()
    logout()
    navigate('/student/login', { replace: true })
  }

  return (
    <div className="student-mobile-nav">
      <button
        type="button"
        className="student-mobile-nav__backdrop"
        aria-label="Close menu"
        onClick={onClose}
      />
      <div
        id="student-mobile-nav"
        className="student-mobile-nav__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Student navigation"
      >
        <div className="student-mobile-nav__top">
          <Link to="/student/dashboard" className="student-sidebar__brand" onClick={onClose}>
            <BrandLogo size="sm" />
            <span className="student-sidebar__mark">
              <p className="student-sidebar__product">Market Blueprints</p>
              <p className="student-sidebar__portal">Student Portal</p>
            </span>
          </Link>
          <button
            type="button"
            className="student-mobile-nav__close"
            aria-label="Close menu"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <StudentNav onNavigate={onClose} />

        <div className="student-sidebar__account">
          <Link
            to="/student/profile"
            className="student-sidebar__profile"
            onClick={onClose}
          >
            <span className="student-avatar student-avatar--sm" aria-hidden="true">
              {getStudentInitials(displayName)}
            </span>
            <div className="student-sidebar__identity">
              <p className="student-sidebar__name">{displayName}</p>
              {email ? <p className="student-sidebar__email">{email}</p> : null}
            </div>
          </Link>
          <Button variant="danger" fullWidth onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </div>
    </div>
  )
}
