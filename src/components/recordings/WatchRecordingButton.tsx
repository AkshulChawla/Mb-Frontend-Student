import { Button } from '../ui/Button'
import { useRecordingPlayer } from '../../context/RecordingPlayerContext'
import type { StudentRecording } from '../../types/recording'

interface WatchRecordingButtonProps {
  recording: StudentRecording
  size?: 'default' | 'large'
}

/** A recording is watchable only when available with a published recording id. */
function getWatchableRecordingId(recording: StudentRecording): string | null {
  return recording.available && typeof recording.recordingId === 'string'
    ? recording.recordingId
    : null
}

export function WatchRecordingButton({
  recording,
  size = 'default',
}: WatchRecordingButtonProps) {
  const { openRecording } = useRecordingPlayer()
  const watchableRecordingId = getWatchableRecordingId(recording)

  if (!watchableRecordingId) {
    return (
      <div className="rec-watch">
        <Button variant="outline" size={size} disabled>
          Watch Recording
        </Button>
        <p className="rec-watch__message" role="status">
          Recording not available yet
        </p>
      </div>
    )
  }

  return (
    <div className="rec-watch">
      <Button
        variant="primary"
        size={size}
        onClick={() => openRecording(watchableRecordingId)}
      >
        Watch Recording
      </Button>
    </div>
  )
}
