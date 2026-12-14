import { getStudentInitials } from '../../utils/studentInitials'

interface ProfileAvatarProps {
  name: string
  imageUrl?: string | null
}

export function ProfileAvatar({ name, imageUrl }: ProfileAvatarProps) {
  const initials = getStudentInitials(name)

  if (imageUrl) {
    return (
      <img
        className="profile-avatar profile-avatar--lg"
        src={imageUrl}
        alt={`${name}'s profile photo`}
      />
    )
  }

  return (
    <span
      className="profile-avatar profile-avatar--lg"
      aria-hidden="true"
    >
      {initials}
    </span>
  )
}
