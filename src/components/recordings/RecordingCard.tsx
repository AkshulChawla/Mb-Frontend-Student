import type { StudentRecording } from '../../types/recording'
import { formatDurationMinutes, formatInstantWeekdayDate } from '../../utils/datetime'
import { RecordingStatus } from './RecordingStatus'
import { WatchRecordingButton } from './WatchRecordingButton'

interface RecordingCardProps {
  recording: StudentRecording
  highlighted?: boolean
}

function padClassNumber(value: number): string {
  return String(value).padStart(2, '0')
}

export function RecordingCard({ recording, highlighted }: RecordingCardProps) {
  const numberLabel = padClassNumber(recording.classNumber)
  const titleId = `recording-${recording.classId}-title`

  return (
    <article
      id={`recording-${recording.classId}`}
      className={`rec-card${recording.available ? '' : ' rec-card--unavailable'}${highlighted ? ' rec-card--highlighted' : ''}`}
      aria-labelledby={titleId}
    >
      <div className="rec-card__thumb" aria-hidden="true">
        <span className="rec-card__thumb-label">{numberLabel}</span>
        {recording.available ? (
          <span className="rec-card__play">Watch</span>
        ) : null}
      </div>

      <div className="rec-card__body">
        <div className="rec-card__header">
          <div>
            <p className="rec-card__number">Class {numberLabel}</p>
            <h3 id={titleId}>{recording.title}</h3>
          </div>
          <RecordingStatus available={recording.available} />
        </div>

        {recording.description ? (
          <p className="rec-card__description">{recording.description}</p>
        ) : null}

        <dl className="rec-card__meta">
          <div>
            <dt>Date</dt>
            <dd>{formatInstantWeekdayDate(recording.date)}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>
              {recording.durationMinutes !== null
                ? formatDurationMinutes(recording.durationMinutes)
                : '—'}
            </dd>
          </div>
        </dl>
      </div>

      <div className="rec-card__action">
        <WatchRecordingButton recording={recording} />
      </div>
    </article>
  )
}
