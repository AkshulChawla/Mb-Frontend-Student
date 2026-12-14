import type { DashboardCourse } from '../../types/dashboard'
import { formatDateOnly } from '../../utils/datetime'
import { EmptyState } from '../ui/PageState'
import { StatusBadge, courseStatusTone } from '../ui/StatusBadge'

interface CourseOverviewCardProps {
  /** Null while the enrolled course is still a draft — a valid, expected state. */
  course: DashboardCourse | null
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function CourseOverviewCard({ course }: CourseOverviewCardProps) {
  if (!course) {
    return (
      <section className="dash-course" aria-labelledby="dash-course-heading">
        <p className="dash-section-label">My Course</p>
        <h2 id="dash-course-heading">Course details</h2>
        <EmptyState
          title="Your course isn't available yet."
          description="You're enrolled — course details will appear here as soon as your course is published."
        />
      </section>
    )
  }

  return (
    <section className="dash-course" aria-labelledby="dash-course-heading">
      <div className="dash-course__top">
        <div>
          <p className="dash-section-label">My Course</p>
          <h2 id="dash-course-heading">{course.title}</h2>
        </div>
        <StatusBadge
          tone={courseStatusTone(course.status)}
          label={capitalize(course.status)}
        />
      </div>

      <p className="dash-course__description">{course.description}</p>

      <dl className="dash-course__stats">
        <div>
          <dt>Delivery</dt>
          <dd>{capitalize(course.deliveryType)}</dd>
        </div>
        <div>
          <dt>Duration</dt>
          <dd>{course.duration}</dd>
        </div>
        <div>
          <dt>Start date</dt>
          <dd>{formatDateOnly(course.startDate)}</dd>
        </div>
      </dl>
    </section>
  )
}
