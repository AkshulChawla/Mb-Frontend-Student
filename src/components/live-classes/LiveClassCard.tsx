import { Button } from '../ui/Button'
import type { StudentLiveClass } from '../../types/liveClass'
import {
  formatDurationMinutes,
  formatInstantTime,
  formatInstantWeekdayDate,
} from '../../utils/datetime'
import { JoinLiveClassButton } from './JoinLiveClassButton'
import { LiveClassStatus } from './LiveClassStatus'

interface LiveClassCardProps {
  liveClass: StudentLiveClass
  highlighted?: boolean
}

function padClassNumber(value: number): string {
  return String(value).padStart(2, '0')
}

function getUpcomingHint(liveClass: StudentLiveClass): string {
  const date = formatInstantWeekdayDate(liveClass.scheduledStart)
  const time = formatInstantTime(liveClass.scheduledStart)
  return `Starts ${date} at ${time}`
}

function ClassAction({ liveClass }: { liveClass: StudentLiveClass }) {
  if (liveClass.status === 'live') {
    return <JoinLiveClassButton liveClass={liveClass} />
  }

  if (liveClass.status === 'completed') {
    // Recording availability lives on the Recordings screen — this list
    // has no recording data, so completed classes simply link there.
    return (
      <Button
        to="/student/recordings"
        state={{ classId: liveClass.id, autoPlay: true }}
        variant="ghost"
      >
        View Recording
      </Button>
    )
  }

  return (
    <div className="live-join">
      <Button variant="outline" disabled>
        Not started yet
      </Button>
      <p className="live-join__hint">{getUpcomingHint(liveClass)}</p>
    </div>
  )
}

export function LiveClassCard({ liveClass, highlighted }: LiveClassCardProps) {
  const numberLabel = padClassNumber(liveClass.classNumber)

  return (
    <article
      id={`live-class-${liveClass.id}`}
      className={`live-card live-card--${liveClass.status}${highlighted ? ' live-card--highlighted' : ''}`}
      aria-labelledby={`live-class-${liveClass.id}-title`}
    >
      <div className="live-card__index" aria-hidden="true">
        {numberLabel}
      </div>

      <div className="live-card__body">
        <div className="live-card__header">
          <div>
            <p className="live-card__number">Class {numberLabel}</p>
            <h3 id={`live-class-${liveClass.id}-title`}>{liveClass.title}</h3>
          </div>
          <LiveClassStatus status={liveClass.status} />
        </div>

        {liveClass.description ? (
          <p className="live-card__description">{liveClass.description}</p>
        ) : null}

        <dl className="live-card__meta">
          <div>
            <dt>Date</dt>
            <dd>{formatInstantWeekdayDate(liveClass.scheduledStart)}</dd>
          </div>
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
          {liveClass.durationMinutes !== null ? (
            <div>
              <dt>Duration</dt>
              <dd>{formatDurationMinutes(liveClass.durationMinutes)}</dd>
            </div>
          ) : null}
        </dl>
      </div>

      <div className="live-card__action">
        <ClassAction liveClass={liveClass} />
      </div>
    </article>
  )
}
