import { Button } from '../ui/Button'
import { EmptyState } from '../ui/PageState'
import type { CourseClass } from '../../types/course'
import { ClassCard } from './ClassCard'

interface ClassListProps {
  classes: CourseClass[]
}

export function ClassList({ classes }: ClassListProps) {
  if (classes.length === 0) {
    return (
      <section className="course-classes" aria-labelledby="course-classes-heading">
        <p className="course-section-label">Course structure</p>
        <h2 id="course-classes-heading">Live classes</h2>
        <EmptyState
          title="No classes are available for this course yet."
          description="Your class schedule will appear here once it is published."
          action={
            <Button to="/student/dashboard" variant="outline">
              Back to dashboard
            </Button>
          }
        />
      </section>
    )
  }

  return (
    <section className="course-classes" aria-labelledby="course-classes-heading">
      <p className="course-section-label">Course structure</p>
      <h2 id="course-classes-heading">{classes.length} live classes</h2>
      <p className="course-classes__intro">
        Follow your full learning path from the first session to the last.
      </p>

      <ol className="class-list">
        {classes.map((courseClass) => (
          <li key={courseClass.id} className="class-list__item">
            <ClassCard courseClass={courseClass} />
          </li>
        ))}
      </ol>
    </section>
  )
}
