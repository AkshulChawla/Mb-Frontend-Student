import { StatusBadge } from '../ui/StatusBadge'

interface RecordingStatusProps {
  available: boolean
}

export function RecordingStatus({ available }: RecordingStatusProps) {
  return (
    <StatusBadge
      tone={available ? 'available' : 'unavailable'}
    />
  )
}
