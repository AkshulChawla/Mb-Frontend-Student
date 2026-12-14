const YOUTUBE_EMBED_ORIGIN = 'https://www.youtube-nocookie.com'

export function isScreenCaptureShortcut(event: KeyboardEvent): boolean {
  const key = event.key.toLowerCase()
  const withMod = event.metaKey || event.ctrlKey

  if (event.key === 'PrintScreen' || key === 'printscreen') {
    return true
  }

  // macOS screenshot / recording shortcuts
  if (event.metaKey && event.shiftKey && ['3', '4', '5', '6'].includes(event.key)) {
    return true
  }

  // Windows Snipping Tool and save/print
  if (withMod && event.shiftKey && key === 's') {
    return true
  }

  if (withMod && (key === 'p' || key === 's')) {
    return true
  }

  // Windows Game Bar recording
  if (event.metaKey && event.altKey && key === 'r') {
    return true
  }

  return false
}

export function sendYouTubeCommand(
  iframe: HTMLIFrameElement | null,
  func: 'pauseVideo' | 'playVideo' | 'stopVideo',
): void {
  const target = iframe?.contentWindow

  if (!target) {
    return
  }

  target.postMessage(
    JSON.stringify({ event: 'command', func, args: [] }),
    YOUTUBE_EMBED_ORIGIN,
  )
}

export function pauseProtectedMedia(
  video: HTMLVideoElement | null,
  iframe: HTMLIFrameElement | null,
): void {
  if (video && !video.paused) {
    video.pause()
  }

  sendYouTubeCommand(iframe, 'pauseVideo')
}

export async function clearClipboard(): Promise<void> {
  if (!navigator.clipboard?.writeText) {
    return
  }

  try {
    await navigator.clipboard.writeText('')
  } catch {
    // Clipboard access is best-effort and may be denied by the browser.
  }
}

export function withYouTubePlaybackGuard(
  embedSrc: string,
  pageOrigin: string,
): string {
  const url = new URL(embedSrc)
  url.searchParams.set('enablejsapi', '1')
  url.searchParams.set('origin', pageOrigin)
  url.searchParams.set('disablekb', '1')
  url.searchParams.set('fs', '0')
  return url.toString()
}
