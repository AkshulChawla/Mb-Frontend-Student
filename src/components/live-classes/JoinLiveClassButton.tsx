import { useState } from 'react'
import { useRecordingPlayer } from '../../context/RecordingPlayerContext'
import type { StudentLiveClass } from '../../types/liveClass'
import {
  canJoinLiveClass,
  toLiveClassPlayback,
} from '../../utils/liveClassJoin'
import { Button } from '../ui/Button'

interface JoinLiveClassButtonProps {
  liveClass: StudentLiveClass
  size?: 'default' | 'large'
}

/**
 * Renders only when status === 'live' AND a YouTube video id is available.
 * Opens the in-app player — never a new tab, and never the watch/share URL.
 */
export function JoinLiveClassButton({
  liveClass,
  size = 'default',
}: JoinLiveClassButtonProps) {
  const { openLiveClass } = useRecordingPlayer()
  const [message, setMessage] = useState<string | null>(null)

  if (!canJoinLiveClass(liveClass)) {
    return null
  }

  function handleJoin() {
    const result = toLiveClassPlayback(liveClass)

    if (!result.ok) {
      setMessage(result.message)
      return
    }

    setMessage(null)
    openLiveClass(result.playback)
  }

  return (
    <div className="live-join">
      <Button
        variant="live"
        size={size}
        onClick={handleJoin}
        aria-describedby={
          message ? `live-join-error-${liveClass.id}` : undefined
        }
      >
        Join Live Class
      </Button>

      {message ? (
        <p
          id={`live-join-error-${liveClass.id}`}
          className="live-join__message"
          role="status"
        >
          {message}
        </p>
      ) : null}
    </div>
  )
}
