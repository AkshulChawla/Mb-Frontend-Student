import type { StudentProfileCourse } from '../../types/profile'
import { formatDateOnly } from '../../utils/datetime'
import { EmptyState } from '../ui/PageState'
import { StatusBadge, courseStatusTone } from '../ui/StatusBadge'
import { Button } from '../ui/Button'

interface CourseInformationProps {
  /** Null while the enrolled course is still a draft — a valid, expected state. */
  course: StudentProfileCourse | null
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function CourseInformation({ course }: CourseInformationProps) {
  if (!course) {
    return (
      <section
        className="profile-card profile-course"
        aria-labelledby="profile-course-heading"
      >
        <p className="profile-section-label">Course information</p>
        <h2 id="profile-course-heading">Your course</h2>
        <EmptyState
          title="No enrolled course was found for your account."
          description="If you recently enrolled, check back shortly or visit My Course."
          action={
            <Button to="/student/course" variant="outline">
              Go to My Course
            </Button>
          }
        />
      </section>
    )
  }

  return (
    <section
      className="profile-card profile-course"
      aria-labelledby="profile-course-heading"
    >
      <div className="profile-card__header">
        <div>
          <p className="profile-section-label">Course information</p>
          <h2 id="profile-course-heading">{course.title}</h2>
        </div>
        <StatusBadge
          tone={courseStatusTone(course.status)}
          label={capitalize(course.status)}
        />
      </div>

      <p className="profile-course__description">{course.description}</p>

      <dl className="profile-stats">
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
