import { Link } from 'react-router-dom'
import { STUDENT_NAV_ITEMS } from '../../constants/studentNav'

export function QuickNavigation() {
  const items = STUDENT_NAV_ITEMS.filter((item) => item.to !== '/student/dashboard')

  return (
    <section className="dash-nav" aria-labelledby="dash-nav-heading">
      <p className="dash-section-label">Quick Navigation</p>
      <h2 id="dash-nav-heading">Explore your portal</h2>

      <nav className="dash-nav__grid" aria-label="Student portal sections">
        {items.map((item) => (
          <Link key={item.to} to={item.to} className="dash-nav__card">
            <span className="dash-nav__title">{item.label}</span>
            <span className="dash-nav__desc">{item.description}</span>
          </Link>
        ))}
      </nav>
    </section>
  )
}
