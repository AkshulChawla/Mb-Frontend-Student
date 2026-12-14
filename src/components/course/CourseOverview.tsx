import type { CourseProgress, DashboardCourse } from '../../types/dashboard'
import { formatDateOnly } from '../../utils/datetime'
import { StatusBadge, courseStatusTone } from '../ui/StatusBadge'

interface CourseOverviewProps {
  course: DashboardCourse
  progress: CourseProgress
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function CourseOverview({ course, progress }: CourseOverviewProps) {
  return (
    <section className="course-overview" aria-labelledby="course-overview-heading">
      <div className="course-overview__top">
        <div>
          <p className="course-section-label">Enrolled course</p>
          <h2 id="course-overview-heading">{course.title}</h2>
          <p className="course-overview__description">{course.description}</p>
        </div>
        <StatusBadge
          tone={courseStatusTone(course.status)}
          label={capitalize(course.status)}
        />
      </div>

      <dl className="course-overview__stats">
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
        <div>
          <dt>Total classes</dt>
          <dd>{progress.totalClasses}</dd>
        </div>
        <div>
          <dt>Completed</dt>
          <dd>{progress.completedClasses}</dd>
        </div>
        <div>
          <dt>Remaining</dt>
          <dd>{progress.remainingClasses}</dd>
        </div>
        <div>
          <dt>Overall progress</dt>
          <dd>{progress.percentage}%</dd>
        </div>
      </dl>
    </section>
  )
}
