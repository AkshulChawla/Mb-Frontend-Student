import { Button } from '../ui/Button'
import type { StudentLiveClass } from '../../types/liveClass'
import {
  formatInstantTime,
  formatInstantWeekdayDate,
} from '../../utils/datetime'
import { JoinLiveClassButton } from './JoinLiveClassButton'
import { LiveClassStatus } from './LiveClassStatus'

interface CurrentLiveClassProps {
  currentClass: StudentLiveClass | null
  nextClass: StudentLiveClass | null
}

function padClassNumber(value: number): string {
  return String(value).padStart(2, '0')
}

function formatTimeRange(liveClass: StudentLiveClass): string {
  const start = formatInstantTime(liveClass.scheduledStart)
  return liveClass.scheduledEnd
    ? `${start} – ${formatInstantTime(liveClass.scheduledEnd)}`
    : start
}

export function CurrentLiveClass({
  currentClass,
  nextClass,
}: CurrentLiveClassProps) {
  // API semantics: currentClass is the live class if one is running,
  // otherwise the first upcoming class; nextClass is the upcoming class
  // after that selection. Status is admin-controlled — branch on it, never
  // on the clock.
  const liveClass = currentClass?.status === 'live' ? currentClass : null
  const upcomingClass =
    currentClass?.status === 'live' ? nextClass : currentClass

  if (liveClass) {
    const numberLabel = padClassNumber(liveClass.classNumber)

    return (
      <section
        className="live-featured live-featured--now"
        aria-labelledby="live-featured-heading"
      >
        <div className="live-featured__copy">
          <p className="live-section-label">Happening now</p>
          <div className="live-featured__title-row">
            <h2 id="live-featured-heading">Live Now</h2>
            <LiveClassStatus status="live" />
          </div>
          <p className="live-featured__number">Class {numberLabel}</p>
          <p className="live-featured__title">{liveClass.title}</p>
          <dl className="live-featured__meta">
            <div>
              <dt>Start time</dt>
              <dd>{formatInstantTime(liveClass.scheduledStart)}</dd>
            </div>
            {liveClass.scheduledEnd ? (
              <div>
                <dt>End time</dt>
                <dd>{formatInstantTime(liveClass.scheduledEnd)}</dd>
              </div>
            ) : null}
          </dl>
        </div>

        <div className="live-featured__action">
          <JoinLiveClassButton liveClass={liveClass} size="large" />
        </div>
      </section>
    )
  }

  if (upcomingClass) {
    const numberLabel = padClassNumber(upcomingClass.classNumber)
    const nextDate = formatInstantWeekdayDate(upcomingClass.scheduledStart)
    const nextStartTime = formatInstantTime(upcomingClass.scheduledStart)

    return (
      <section
        className="live-featured live-featured--next"
        aria-labelledby="live-featured-heading"
      >
        <div className="live-featured__copy">
          <p className="live-section-label">Coming up</p>
          <div className="live-featured__title-row">
            <h2 id="live-featured-heading">Next Class</h2>
            <LiveClassStatus status="upcoming" />
          </div>
          <p className="live-featured__number">Class {numberLabel}</p>
          <p className="live-featured__title">{upcomingClass.title}</p>
          <dl className="live-featured__meta">
            <div>
              <dt>Date</dt>
              <dd>{nextDate}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{formatTimeRange(upcomingClass)}</dd>
            </div>
          </dl>
          <p className="live-featured__hint">
            Starts {nextDate} at {nextStartTime}
          </p>
        </div>

        <div className="live-featured__action">
          <Button variant="outline" size="large" disabled>
            Not started yet
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section
      className="live-featured live-featured--empty"
      aria-labelledby="live-featured-heading"
    >
      <p className="live-section-label">Schedule</p>
      <h2 id="live-featured-heading">No upcoming classes</h2>
      <p className="live-featured__empty">
        There is no live session right now, and no upcoming live classes are
        scheduled. Check Recordings to revisit completed classes.
      </p>
      <Button to="/student/recordings" variant="outline">
        View recordings
      </Button>
    </section>
  )
}
