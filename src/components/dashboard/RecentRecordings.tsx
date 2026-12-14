import { Button } from '../ui/Button'
import { EmptyState } from '../ui/PageState'
import { StatusBadge } from '../ui/StatusBadge'
import type { StudentRecordingItem } from '../../types/dashboard'
import { useRecordingPlayer } from '../../context/RecordingPlayerContext'
import { formatDurationMinutes, formatInstantDate } from '../../utils/datetime'

interface RecentRecordingsProps {
  recordings: StudentRecordingItem[]
}

/** A recording is watchable only when available with a published recording id. */
function getWatchableRecordingId(
  recording: StudentRecordingItem,
): string | null {
  return recording.available && typeof recording.recordingId === 'string'
    ? recording.recordingId
    : null
}

export function RecentRecordings({ recordings }: RecentRecordingsProps) {
  const { openRecording } = useRecordingPlayer()

  return (
    <section
      className="dash-recordings"
      aria-labelledby="dash-recordings-heading"
    >
      <p className="dash-section-label">Recent Recordings</p>
      <h2 id="dash-recordings-heading">Catch up on past classes</h2>

      {recordings.length === 0 ? (
        <EmptyState
          title="No recordings available yet."
          description="Completed class recordings will appear here."
          action={
            <Button to="/student/recordings" variant="outline">
              View recordings
            </Button>
          }
        />
      ) : (
        <ul className="dash-recordings__list">
          {recordings.map((recording) => {
            const watchableRecordingId = getWatchableRecordingId(recording)

            return (
              <li key={recording.classId} className="dash-recordings__item">
                <div className="dash-recordings__info">
                  <p className="dash-recordings__class">
                    Class {recording.classNumber}
                  </p>
                  <h3>{recording.title}</h3>
                  <p className="dash-recordings__meta">
                    <span>{formatInstantDate(recording.date)}</span>
                    {recording.durationMinutes !== null ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {formatDurationMinutes(recording.durationMinutes)}
                        </span>
                      </>
                    ) : null}
                  </p>
                </div>
                {watchableRecordingId ? (
                  <Button
                    variant="ghost"
                    onClick={() => openRecording(watchableRecordingId)}
                  >
                    Watch
                  </Button>
                ) : (
                  <StatusBadge tone="unavailable" />
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
