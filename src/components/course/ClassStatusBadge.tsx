import type { ClassStatus } from '../../types/course'
import { StatusBadge } from '../ui/StatusBadge'

interface ClassStatusBadgeProps {
  status: ClassStatus
}

export function ClassStatusBadge({ status }: ClassStatusBadgeProps) {
  return <StatusBadge tone={status} />
}
