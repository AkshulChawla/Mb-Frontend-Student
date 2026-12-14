import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getStudentInitials } from '../../utils/studentInitials'

interface StudentHeaderProps {
  pageTitle: string
  menuOpen: boolean
  onMenuToggle: () => void
}

export function StudentHeader({
  pageTitle,
  menuOpen,
  onMenuToggle,
}: StudentHeaderProps) {
  const { student } = useAuth()
  const displayName = student?.name ?? 'Student'

  return (
    <header className="student-header">
      <div className="student-header__inner">
        <div className="student-header__left">
          <button
            type="button"
            className="student-header__menu"
            aria-expanded={menuOpen}
            aria-controls="student-mobile-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={onMenuToggle}
          >
            <span />
            <span />
            <span />
          </button>
          <p className="student-header__title">{pageTitle}</p>
        </div>

        <Link
          to="/student/profile"
          className="student-header__profile"
          aria-label="Open profile"
        >
          <span className="student-avatar student-avatar--sm" aria-hidden="true">
            {getStudentInitials(displayName)}
          </span>
          <p className="student-header__name">{displayName}</p>
        </Link>
      </div>
    </header>
  )
}
