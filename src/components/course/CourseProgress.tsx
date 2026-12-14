import type { CourseProgress } from '../../types/dashboard'

interface CourseProgressProps {
  progress: CourseProgress
}

export function CourseProgress({ progress }: CourseProgressProps) {
  const { completedClasses, totalClasses, remainingClasses, percentage } =
    progress

  return (
    <section className="course-progress" aria-labelledby="course-progress-heading">
      <div className="course-progress__header">
        <div>
          <p className="course-section-label">Progress</p>
          <h2 id="course-progress-heading">
            {completedClasses} / {totalClasses} Classes Completed
          </h2>
        </div>
        <p className="course-progress__percent" aria-hidden="true">
          {percentage}%
        </p>
      </div>

      <div
        className="course-progress__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        aria-label={`Course progress: ${percentage} percent`}
      >
        <div
          className="course-progress__fill"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="course-progress__meta">
        <span>{completedClasses} completed</span>
        <span>{remainingClasses} remaining</span>
      </div>
    </section>
  )
}
