import type { LiveClassStatus } from '../../types/liveClass'
import { StatusBadge } from '../ui/StatusBadge'

interface LiveClassStatusBadgeProps {
  status: LiveClassStatus
}

export function LiveClassStatus({ status }: LiveClassStatusBadgeProps) {
  return <StatusBadge tone={status} />
}
