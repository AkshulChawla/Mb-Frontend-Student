import { NavLink } from 'react-router-dom'
import { STUDENT_NAV_ITEMS } from '../../constants/studentNav'
import { NavIcon } from '../icons/NavIcons'

interface StudentNavProps {
  onNavigate?: () => void
}

export function StudentNav({ onNavigate }: StudentNavProps) {
  return (
    <nav className="student-nav" aria-label="Student portal">
      {STUDENT_NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            isActive
              ? 'student-nav__link student-nav__link--active'
              : 'student-nav__link'
          }
          onClick={onNavigate}
        >
          <NavIcon name={item.icon} className="student-nav__icon" />
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
