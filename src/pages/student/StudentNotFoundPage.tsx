import { Link } from 'react-router-dom'
import { BrandLogo } from '../../components/brand/BrandLogo'
import { Button } from '../../components/ui/Button'
import './StudentNotFoundPage.css'

export function StudentNotFoundPage() {
  return (
    <div className="not-found">
      <BrandLogo size="md" className="not-found__logo" />
      <p className="not-found__eyebrow">Student Portal</p>
      <h1>Page not found</h1>
      <p className="not-found__message">
        This page is not part of your Student Portal. Check the link and try
        again, or return to your dashboard.
      </p>
      <Button to="/student/dashboard" variant="primary">
        Back to dashboard
      </Button>
      <Link to="/student/course" className="not-found__secondary">
        Go to My Course
      </Link>
    </div>
  )
}
