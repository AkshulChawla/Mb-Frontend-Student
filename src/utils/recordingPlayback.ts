/**
 * Builds the in-app player source for a playback session. The API returns
 * `playback: { provider: "youtube", videoId }` — never a source URL — so the
 * privacy-enhanced embed is assembled client-side. The embed source is for
 * the player iframe only and must never be rendered in the UI.
 */
export function toYouTubeEmbedSrc(
  videoId: string,
  options?: { autoplay?: boolean },
): string {
  const embed = new URL(
    `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`,
  )
  embed.searchParams.set('rel', '0')
  embed.searchParams.set('modestbranding', '1')
  embed.searchParams.set('playsinline', '1')
  embed.searchParams.set('fs', '0')
  embed.searchParams.set('disablekb', '1')
  if (options?.autoplay) {
    embed.searchParams.set('autoplay', '1')
  }
  return embed.toString()
}
