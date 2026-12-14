import { Button } from '../ui/Button'
import type { StudentRecording } from '../../types/recording'
import { formatDurationMinutes, formatInstantWeekdayDate } from '../../utils/datetime'
import { RecordingStatus } from './RecordingStatus'
import { WatchRecordingButton } from './WatchRecordingButton'

interface LatestRecordingProps {
  recording: StudentRecording | null
}

function padClassNumber(value: number): string {
  return String(value).padStart(2, '0')
}

export function LatestRecording({ recording }: LatestRecordingProps) {
  if (!recording) {
    return (
      <section
        className="rec-featured rec-featured--empty"
        aria-labelledby="rec-featured-heading"
      >
        <p className="rec-section-label">Library</p>
        <h2 id="rec-featured-heading">No recordings yet</h2>
        <p className="rec-featured__empty">
          Recordings will appear here after your live classes are completed and
          published.
        </p>
        <Button to="/student/live-classes" variant="outline">
          View live classes
        </Button>
      </section>
    )
  }

  const numberLabel = padClassNumber(recording.classNumber)

  return (
    <section
      className="rec-featured"
      aria-labelledby="rec-featured-heading"
    >
      <div className="rec-featured__thumb" aria-hidden="true">
        <span className="rec-featured__thumb-label">Class {numberLabel}</span>
        <span className="rec-featured__play">Play</span>
      </div>

      <div className="rec-featured__copy">
        <p className="rec-section-label">Just added</p>
        <div className="rec-featured__title-row">
          <h2 id="rec-featured-heading">Latest Recording</h2>
          <RecordingStatus available={recording.available} />
        </div>
        <p className="rec-featured__number">Class {numberLabel}</p>
        <p className="rec-featured__title">{recording.title}</p>
        <dl className="rec-featured__meta">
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

      <div className="rec-featured__action">
        <WatchRecordingButton recording={recording} size="large" />
      </div>
    </section>
  )
}
