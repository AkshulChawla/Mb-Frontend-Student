import type { CourseProgress } from '../../types/dashboard'

interface ProgressSectionProps {
  progress: CourseProgress | null
}

export function ProgressSection({ progress }: ProgressSectionProps) {
  // Null while the course is a draft; the course card already shows the
  // waiting state, so no progress section is rendered.
  if (!progress) {
    return null
  }

  const { completedClasses, totalClasses, remainingClasses, percentage } =
    progress

  return (
    <section className="dash-progress" aria-labelledby="dash-progress-heading">
      <div className="dash-progress__header">
        <div>
          <p className="dash-section-label">Progress</p>
          <h2 id="dash-progress-heading">
            {completedClasses} of {totalClasses} classes completed
          </h2>
        </div>
        <p className="dash-progress__percent" aria-hidden="true">
          {percentage}%
        </p>
      </div>

      <div
        className="dash-progress__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        aria-label={`Course progress: ${percentage} percent`}
      >
        <div
          className="dash-progress__fill"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="dash-progress__meta">
        <span>{completedClasses} completed</span>
        <span>{remainingClasses} remaining</span>
      </div>
    </section>
  )
}
