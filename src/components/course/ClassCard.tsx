import type { ReactNode } from 'react'
import { Button } from '../ui/Button'
import type { CourseClass } from '../../types/course'
import {
  formatDurationMinutes,
  formatInstantTime,
  formatInstantWeekdayDate,
} from '../../utils/datetime'
import { ClassStatusBadge } from './ClassStatusBadge'

interface ClassCardProps {
  courseClass: CourseClass
}

function padClassNumber(value: number): string {
  return String(value).padStart(2, '0')
}

function formatTimeRange(courseClass: CourseClass): string {
  const start = formatInstantTime(courseClass.scheduledStart)
  return courseClass.scheduledEnd
    ? `${start} – ${formatInstantTime(courseClass.scheduledEnd)}`
    : start
}

/**
 * Navigation-only actions. This payload has no liveUrl or sourceUrl —
 * joining and playback live on the pages these buttons lead to.
 * Upcoming classes get no action; the status badge already says it.
 */
function classAction(courseClass: CourseClass): ReactNode {
  if (courseClass.status === 'live') {
    return (
      <Button
        to="/student/live-classes"
        state={{ classId: courseClass.id }}
        variant="live"
      >
        Join Live Class
      </Button>
    )
  }

  if (courseClass.status === 'completed') {
    if (!courseClass.recordingAvailable) {
      return (
        <Button variant="outline" disabled>
          Recording Unavailable
        </Button>
      )
    }

    return (
      <Button
        to="/student/recordings"
        state={{ classId: courseClass.id, autoPlay: true }}
        variant="ghost"
      >
        View Recording
      </Button>
    )
  }

  return null
}

export function ClassCard({ courseClass }: ClassCardProps) {
  const numberLabel = padClassNumber(courseClass.classNumber)
  const action = classAction(courseClass)

  return (
    <article
      className={`class-card class-card--${courseClass.status}`}
      aria-labelledby={`class-${courseClass.id}-title`}
    >
      <div className="class-card__index" aria-hidden="true">
        {numberLabel}
      </div>

      <div className="class-card__body">
        <div className="class-card__header">
          <div className="class-card__heading">
            <p className="class-card__number">Class {numberLabel}</p>
            <h3 id={`class-${courseClass.id}-title`}>{courseClass.title}</h3>
          </div>
          <ClassStatusBadge status={courseClass.status} />
        </div>

        {courseClass.description ? (
          <p className="class-card__description">{courseClass.description}</p>
        ) : null}

        <dl className="class-card__meta">
          <div>
            <dt>Date</dt>
            <dd>{formatInstantWeekdayDate(courseClass.scheduledStart)}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{formatTimeRange(courseClass)}</dd>
          </div>
          {courseClass.durationMinutes !== null ? (
            <div>
              <dt>Duration</dt>
              <dd>{formatDurationMinutes(courseClass.durationMinutes)}</dd>
            </div>
          ) : null}
        </dl>
      </div>

      {action !== null ? (
        <div className="class-card__action">{action}</div>
      ) : null}
    </article>
  )
}
