import type { StudentProfile } from '../../types/profile'
import { formatInstantDate } from '../../utils/datetime'
import { Button } from '../ui/Button'
import {
  StatusBadge,
  accountStatusTone,
  enrollmentStatusTone,
} from '../ui/StatusBadge'

interface AccountInformationProps {
  profile: StudentProfile
  onLogout: () => void
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function AccountInformation({
  profile,
  onLogout,
}: AccountInformationProps) {
  return (
    <section
      className="profile-card profile-account"
      aria-labelledby="profile-account-heading"
    >
      <div>
        <p className="profile-section-label">Account</p>
        <h2 id="profile-account-heading">Account information</h2>
      </div>

      <dl className="profile-details">
        <div>
          <dt>Student ID</dt>
          <dd>{profile.displayId}</dd>
        </div>
        <div>
          <dt>Account status</dt>
          <dd>
            <StatusBadge
              tone={accountStatusTone(profile.status)}
              label={capitalize(profile.status)}
            />
          </dd>
        </div>
        <div>
          <dt>Enrollment status</dt>
          <dd>
            <StatusBadge
              tone={enrollmentStatusTone(profile.enrollment.status)}
              label={capitalize(profile.enrollment.status)}
            />
          </dd>
        </div>
        <div>
          <dt>Enrolled on</dt>
          <dd>{formatInstantDate(profile.enrollment.enrolledAt)}</dd>
        </div>
        <div>
          <dt>Member since</dt>
          <dd>{formatInstantDate(profile.createdAt)}</dd>
        </div>
      </dl>

      <Button variant="danger" onClick={onLogout}>
        Log out
      </Button>
    </section>
  )
}
