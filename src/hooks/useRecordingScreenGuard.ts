import { useEffect, useRef, type RefObject } from 'react'
import {
  clearClipboard,
  isScreenCaptureShortcut,
  pauseProtectedMedia,
} from '../utils/recordingScreenGuard'

/** Shared by the recording player and the in-app live class player. */
interface UseRecordingScreenGuardOptions {
  active: boolean
  shielded: boolean
  videoRef: RefObject<HTMLVideoElement | null>
  iframeRef: RefObject<HTMLIFrameElement | null>
  onShield: () => void
}

export function useRecordingScreenGuard({
  active,
  shielded,
  videoRef,
  iframeRef,
  onShield,
}: UseRecordingScreenGuardOptions): void {
  const onShieldRef = useRef(onShield)
  const activeRef = useRef(active)

  onShieldRef.current = onShield
  activeRef.current = active

  useEffect(() => {
    if (!active) {
      return
    }

    const openedAt = Date.now()
    const video = videoRef.current

    function shieldPlayback() {
      pauseProtectedMedia(videoRef.current, iframeRef.current)
      onShieldRef.current()
    }

    function handleCaptureKey(event: KeyboardEvent) {
      if (!isScreenCaptureShortcut(event)) {
        return
      }

      event.preventDefault()
      event.stopPropagation()
      shieldPlayback()
      void clearClipboard()
    }

    function maybeShieldLostFocus() {
      if (!activeRef.current || Date.now() - openedAt < 400) {
        return
      }

      if (document.hidden || !document.hasFocus()) {
        shieldPlayback()
      }
    }

    function handleBlur() {
      window.setTimeout(maybeShieldLostFocus, 0)
    }

    function handleContextMenu(event: MouseEvent) {
      event.preventDefault()
    }

    function handleCopy(event: ClipboardEvent) {
      event.preventDefault()
    }

    function handleDragStart(event: DragEvent) {
      event.preventDefault()
    }

    function handleBeforePrint(event: Event) {
      event.preventDefault()
      shieldPlayback()
    }

    function handlePictureInPicture() {
      shieldPlayback()
      if (document.pictureInPictureElement) {
        void document.exitPictureInPicture()
      }
    }

    function handleFullscreenChange() {
      if (!document.fullscreenElement) {
        return
      }

      void document.exitFullscreen()
      shieldPlayback()
    }

    function handleIosFullscreen() {
      const media = videoRef.current as
        | (HTMLVideoElement & { webkitExitFullscreen?: () => void })
        | null

      media?.webkitExitFullscreen?.()
      shieldPlayback()
    }

    document.addEventListener('keydown', handleCaptureKey, true)
    document.addEventListener('keyup', handleCaptureKey, true)
    document.addEventListener('visibilitychange', maybeShieldLostFocus)
    window.addEventListener('blur', handleBlur)
    window.addEventListener('focus', maybeShieldLostFocus)
    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('copy', handleCopy)
    document.addEventListener('cut', handleCopy)
    document.addEventListener('dragstart', handleDragStart)
    window.addEventListener('beforeprint', handleBeforePrint)
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    video?.addEventListener('enterpictureinpicture', handlePictureInPicture)
    video?.addEventListener('webkitbeginfullscreen', handleIosFullscreen)

    return () => {
      document.removeEventListener('keydown', handleCaptureKey, true)
      document.removeEventListener('keyup', handleCaptureKey, true)
      document.removeEventListener('visibilitychange', maybeShieldLostFocus)
      window.removeEventListener('blur', handleBlur)
      window.removeEventListener('focus', maybeShieldLostFocus)
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('copy', handleCopy)
      document.removeEventListener('cut', handleCopy)
      document.removeEventListener('dragstart', handleDragStart)
      window.removeEventListener('beforeprint', handleBeforePrint)
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      video?.removeEventListener('enterpictureinpicture', handlePictureInPicture)
      video?.removeEventListener('webkitbeginfullscreen', handleIosFullscreen)
    }
  }, [active, iframeRef, videoRef])

  useEffect(() => {
    if (!active || !shielded) {
      return
    }

    const video = videoRef.current

    function keepPaused() {
      pauseProtectedMedia(videoRef.current, iframeRef.current)
    }

    video?.addEventListener('play', keepPaused)

    const poll = window.setInterval(keepPaused, 400)

    return () => {
      video?.removeEventListener('play', keepPaused)
      window.clearInterval(poll)
    }
  }, [active, iframeRef, shielded, videoRef])
}
