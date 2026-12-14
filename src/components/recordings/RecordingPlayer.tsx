import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useRecordingPlayer } from '../../context/RecordingPlayerContext'
import { useRecordingScreenGuard } from '../../hooks/useRecordingScreenGuard'
import { isApiError } from '../../services/api'
import { studentRecordingService } from '../../services/studentRecordingService'
import type { RecordingPlaybackSession } from '../../types/recording'
import { formatDurationMinutes, formatInstantWeekdayDate } from '../../utils/datetime'
import { toYouTubeEmbedSrc } from '../../utils/recordingPlayback'
import { withYouTubePlaybackGuard } from '../../utils/recordingScreenGuard'
import './RecordingPlayer.css'

const FALLBACK_PLAYBACK_ERROR =
  'Something went wrong while starting playback. Please try again.'

type PlayerLoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; session: RecordingPlaybackSession }

function padClassNumber(value: number): string {
  return String(value).padStart(2, '0')
}

function watermarkLabel(email: string, studentId: string): string {
  return `${email} · ${studentId}`
}

export function RecordingPlayer() {
  const { student } = useAuth()
  const { activeRecordingId, closeRecording } = useRecordingPlayer()
  const titleId = useId()
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [shielded, setShielded] = useState(false)
  const [loadState, setLoadState] = useState<PlayerLoadState>({
    status: 'loading',
  })

  const shieldPlayback = useCallback(() => {
    setShielded(true)
  }, [])

  useRecordingScreenGuard({
    active: Boolean(activeRecordingId) && loadState.status === 'ready',
    shielded,
    videoRef,
    iframeRef,
    onShield: shieldPlayback,
  })

  useEffect(() => {
    if (!activeRecordingId) {
      return
    }

    let cancelled = false
    setLoadState({ status: 'loading' })
    setShielded(false)

    const recordingId = activeRecordingId

    async function loadSession() {
      try {
        const session =
          await studentRecordingService.createPlaybackSession(recordingId)

        if (!cancelled) {
          setLoadState({ status: 'ready', session })
        }
      } catch (error) {
        if (!cancelled) {
          // 404 RECORDING_NOT_FOUND / 409 RECORDING_UNPUBLISHED — render the
          // server's error.message as-is.
          setLoadState({
            status: 'error',
            message: isApiError(error)
              ? error.message
              : FALLBACK_PLAYBACK_ERROR,
          })
        }
      }
    }

    void loadSession()

    return () => {
      cancelled = true
    }
  }, [activeRecordingId])

  useEffect(() => {
    if (!activeRecordingId) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeRecording()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeRecordingId, closeRecording])

  if (!activeRecordingId) {
    return null
  }

  const heading =
    loadState.status === 'ready'
      ? loadState.session.title
      : 'Class recording'

  const watermark =
    student && loadState.status === 'ready'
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
        aria-label="Close recording player"
        onClick={closeRecording}
      />

      <div className="rec-player__dialog">
        <header className="rec-player__header">
          <div className="rec-player__heading">
            {loadState.status === 'ready' ? (
              <p className="rec-player__kicker">
                Class {padClassNumber(loadState.session.classNumber)}
              </p>
            ) : null}
            <h2 id={titleId}>{heading}</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="rec-player__close"
            onClick={closeRecording}
          >
            Close
          </button>
        </header>

        <div className="rec-player__stage">
          {loadState.status === 'loading' ? (
            <div className="rec-player__status" role="status">
              <span className="rec-player__spinner" aria-hidden="true" />
              <p>Loading recording…</p>
            </div>
          ) : null}

          {loadState.status === 'error' ? (
            <div className="rec-player__status" role="alert">
              <p>{loadState.message}</p>
              <button
                type="button"
                className="rec-player__action"
                onClick={closeRecording}
              >
                Back to library
              </button>
            </div>
          ) : null}

          {loadState.status === 'ready' ? (
            <iframe
              ref={iframeRef}
              title={loadState.session.title}
              src={withYouTubePlaybackGuard(
                toYouTubeEmbedSrc(loadState.session.playback.videoId),
                window.location.origin,
              )}
              className="rec-player__media"
              allow="accelerometer; autoplay; encrypted-media; gyroscope"
              sandbox="allow-scripts allow-same-origin"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : null}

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
                Playback paused to protect this recording
              </p>
              <p id={`${titleId}-shield-copy`}>
                Screenshots and screen recording are not allowed while a class
                recording is playing.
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

        {loadState.status === 'ready' ? (
          <footer className="rec-player__meta">
            <p>
              {formatInstantWeekdayDate(loadState.session.date)}
              {loadState.session.durationMinutes !== null ? (
                <>
                  <span aria-hidden="true"> · </span>
                  {formatDurationMinutes(loadState.session.durationMinutes)}
                </>
              ) : null}
            </p>
            <p className="rec-player__note">
              Playback is protected. Screenshots, downloads, and screen
              recording are blocked in the student portal.
            </p>
          </footer>
        ) : null}
      </div>
    </div>
  )
}
