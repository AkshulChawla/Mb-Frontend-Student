import type { StudentProfile } from '../../types/profile'
import { formatPhoneForDisplay } from '../../utils/phone'
import { ProfileAvatar } from './ProfileAvatar'
import { StatusBadge, accountStatusTone } from '../ui/StatusBadge'

interface PersonalInformationProps {
  profile: StudentProfile
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function PersonalInformation({ profile }: PersonalInformationProps) {
  return (
    <section
      className="profile-card profile-personal"
      aria-labelledby="profile-personal-heading"
    >
      <div className="profile-card__header">
        <div>
          <p className="profile-section-label">Personal information</p>
          <h2 id="profile-personal-heading">Your details</h2>
        </div>
      </div>

      <div className="profile-personal__body">
        <ProfileAvatar name={profile.name} imageUrl={profile.avatarUrl} />

        <dl className="profile-details">
          <div>
            <dt>Name</dt>
            <dd>{profile.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{profile.email}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{formatPhoneForDisplay(profile.phone)}</dd>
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
        </dl>
      </div>
    </section>
  )
}
