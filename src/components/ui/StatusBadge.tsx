import './StatusBadge.css'

export type StatusTone =
  | 'upcoming'
  | 'live'
  | 'completed'
  | 'active'
  | 'available'
  | 'unavailable'
  | 'paused'
  | 'pending'
  | 'inactive'
  | 'expired'

const STATUS_LABEL: Record<StatusTone, string> = {
  upcoming: 'Upcoming',
  live: 'Live',
  completed: 'Completed',
  active: 'Active',
  available: 'Available',
  unavailable: 'Not Available',
  paused: 'Paused',
  pending: 'Pending',
  inactive: 'Inactive',
  expired: 'Expired',
}

interface StatusBadgeProps {
  tone: StatusTone
  label?: string
}

export function StatusBadge({ tone, label }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-badge--${tone}`}>
      {tone === 'live' ? (
        <span className="status-badge__pulse" aria-hidden="true" />
      ) : null}
      {label ?? STATUS_LABEL[tone]}
    </span>
  )
}

export function courseStatusTone(
  status: string,
): Extract<StatusTone, 'active' | 'completed' | 'paused'> {
  if (status === 'completed' || status === 'paused') {
    return status
  }

  return 'active'
}

export function enrollmentStatusTone(
  status: string,
): Extract<StatusTone, 'active' | 'pending' | 'expired'> {
  if (status === 'pending' || status === 'expired') {
    return status
  }

  return 'active'
}

export function accountStatusTone(
  status: string,
): Extract<StatusTone, 'active' | 'inactive'> {
  return status === 'inactive' ? 'inactive' : 'active'
}
