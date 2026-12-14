const YOUTUBE_VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/

const YOUTUBE_PATH_MARKERS = new Set(['live', 'embed', 'v', 'shorts'])

export function isYouTubeVideoId(value: string): boolean {
  return YOUTUBE_VIDEO_ID_PATTERN.test(value)
}

/**
 * Resolves a YouTube watch / live / share URL (or a bare id) to an 11-character
 * video id. Returns null for anything that is not a YouTube id so the UI never
 * falls back to opening the original URL.
 */
export function extractYouTubeVideoId(
  rawUrl: string | null | undefined,
): string | null {
  const trimmed = rawUrl?.trim()

  if (!trimmed) {
    return null
  }

  if (isYouTubeVideoId(trimmed)) {
    return trimmed
  }

  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return null
  }

  const host = url.hostname.replace(/^(www|m|music)\./i, '').toLowerCase()
  const isYouTubeHost =
    host === 'youtu.be' ||
    host === 'youtube.com' ||
    host === 'youtube-nocookie.com'

  if (!isYouTubeHost) {
    return null
  }

  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0] ?? ''
    return isYouTubeVideoId(id) ? id : null
  }

  const fromQuery = url.searchParams.get('v')
  if (fromQuery && isYouTubeVideoId(fromQuery)) {
    return fromQuery
  }

  const segments = url.pathname.split('/').filter(Boolean)
  const markerIndex = segments.findIndex((segment) =>
    YOUTUBE_PATH_MARKERS.has(segment),
  )

  if (markerIndex >= 0) {
    const id = segments[markerIndex + 1] ?? ''
    return isYouTubeVideoId(id) ? id : null
  }

  return null
}
