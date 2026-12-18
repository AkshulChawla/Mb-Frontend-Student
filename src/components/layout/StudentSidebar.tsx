import { Link, useNavigate } from 'react-router-dom'
import { BrandLogo } from '../brand/BrandLogo'
import { Button } from '../ui/Button'
import { useAuth } from '../../context/AuthContext'
import { getStudentInitials } from '../../utils/studentInitials'
import { StudentNav } from './StudentNav'

export function StudentSidebar() {
  const { student, logout } = useAuth()
  const navigate = useNavigate()
  const displayName = student?.name ?? 'Student'
  const email = student?.email ?? ''

  function handleLogout() {
    logout()
    navigate('/student/login', { replace: true })
  }

  return (
    <aside className="student-sidebar">
      <Link to="/student/dashboard" className="student-sidebar__brand">
        <BrandLogo size="sm" />
        <span className="student-sidebar__mark">
          <p className="student-sidebar__product">Market Blueprints</p>
          <p className="student-sidebar__portal">Student Portal</p>
        </span>
      </Link>

      <StudentNav />

      <div className="student-sidebar__account">
        <Link to="/student/profile" className="student-sidebar__profile">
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
    </aside>
  )
}
