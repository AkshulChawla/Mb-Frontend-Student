import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useRecordingPlayer } from '../../context/RecordingPlayerContext'
import { useRecordingScreenGuard } from '../../hooks/useRecordingScreenGuard'
import {
  formatDurationMinutes,
  formatInstantTime,
  formatInstantWeekdayDate,
} from '../../utils/datetime'
import { toYouTubeEmbedSrc } from '../../utils/recordingPlayback'
import { withYouTubePlaybackGuard } from '../../utils/recordingScreenGuard'
import { StatusBadge } from '../ui/StatusBadge'
import '../recordings/RecordingPlayer.css'
import './LiveClassPlayer.css'

function padClassNumber(value: number): string {
  return String(value).padStart(2, '0')
}

function watermarkLabel(email: string, studentId: string): string {
  return `${email} · ${studentId}`
}

export function LiveClassPlayer() {
  const { student } = useAuth()
  const { activeLiveClass, closeLiveClass } = useRecordingPlayer()
  const titleId = useId()
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [shielded, setShielded] = useState(false)

  const shieldPlayback = useCallback(() => {
    setShielded(true)
  }, [])

  useRecordingScreenGuard({
    active: Boolean(activeLiveClass),
    shielded,
    videoRef,
    iframeRef,
    onShield: shieldPlayback,
  })

  useEffect(() => {
    if (!activeLiveClass) {
      return
    }

    setShielded(false)
  }, [activeLiveClass])

  useEffect(() => {
    if (!activeLiveClass) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeLiveClass()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeLiveClass, closeLiveClass])

  if (!activeLiveClass) {
    return null
  }

  const watermark = student
    ? watermarkLabel(student.email, student.id)
    : null

  return (
    <div
      className="rec-player"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onContextMenu={(event) => event.preventDefault()}
    >
      <button
        type="button"
        className="rec-player__backdrop"
        aria-label="Close live class player"
        onClick={closeLiveClass}
      />

      <div className="rec-player__dialog">
        <header className="rec-player__header">
          <div className="rec-player__heading">
            <p className="rec-player__kicker rec-player__kicker--live">
              Class {padClassNumber(activeLiveClass.classNumber)}
            </p>
            <h2 id={titleId}>{activeLiveClass.title}</h2>
          </div>
          <div className="live-player__header-actions">
            <StatusBadge tone="live" />
            <button
              ref={closeButtonRef}
              type="button"
              className="rec-player__close"
              onClick={closeLiveClass}
            >
              Close
            </button>
          </div>
        </header>

        <div className="rec-player__stage">
          <iframe
            ref={iframeRef}
            title={activeLiveClass.title}
            src={withYouTubePlaybackGuard(
              toYouTubeEmbedSrc(activeLiveClass.videoId, { autoplay: true }),
              window.location.origin,
            )}
            className="rec-player__media"
            allow="accelerometer; autoplay; encrypted-media; gyroscope"
            sandbox="allow-scripts allow-same-origin"
            referrerPolicy="strict-origin-when-cross-origin"
          />

          {watermark ? (
            <div className="rec-player__watermark" aria-hidden="true">
              {Array.from({ length: 18 }, (_, index) => (
                <span key={index}>{watermark}</span>
              ))}
            </div>
          ) : null}

          {shielded ? (
            <div
              className="rec-player__shield"
              role="alertdialog"
              aria-labelledby={`${titleId}-shield`}
              aria-describedby={`${titleId}-shield-copy`}
            >
              <p id={`${titleId}-shield`} className="rec-player__shield-title">
                Playback paused to protect this live class
              </p>
              <p id={`${titleId}-shield-copy`}>
                Screenshots and screen recording are not allowed while a live
                class is playing.
              </p>
              <button
                type="button"
                className="rec-player__action"
                onClick={() => setShielded(false)}
              >
                Continue watching
              </button>
            </div>
          ) : null}
        </div>

        <footer className="rec-player__meta">
          <p>
            {formatInstantWeekdayDate(activeLiveClass.scheduledStart)}
            <span aria-hidden="true"> · </span>
            {formatInstantTime(activeLiveClass.scheduledStart)}
            {activeLiveClass.durationMinutes !== null ? (
              <>
                <span aria-hidden="true"> · </span>
                {formatDurationMinutes(activeLiveClass.durationMinutes)}
              </>
            ) : null}
          </p>
          <p className="rec-player__note">
            This live class plays in the student portal only. Screenshots,
            downloads, and screen recording are blocked.
          </p>
        </footer>
      </div>
    </div>
  )
}
