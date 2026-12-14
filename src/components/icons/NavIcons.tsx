import type { ReactElement, SVGProps } from 'react'
import type { StudentNavIconName } from '../../constants/studentNav'

type IconProps = SVGProps<SVGSVGElement>

function BaseIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    />
  )
}

function DashboardIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="4.5" rx="1.5" />
      <rect x="13.5" y="10.5" width="7" height="10" rx="1.5" />
      <rect x="3.5" y="13" width="7" height="7.5" rx="1.5" />
    </BaseIcon>
  )
}

function CourseIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <path d="M8 7h8M8 11h5" />
    </BaseIcon>
  )
}

function LiveIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M16.8 7.2a6.5 6.5 0 0 1 0 9.6M7.2 7.2a6.5 6.5 0 0 0 0 9.6" />
      <path d="M19.5 4.6a10 10 0 0 1 0 14.8M4.5 4.6a10 10 0 0 0 0 14.8" />
    </BaseIcon>
  )
}

function RecordingsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
      <path d="M10 9.5v5l4.5-2.5L10 9.5z" fill="currentColor" stroke="none" />
    </BaseIcon>
  )
}

function ProfileIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5.5 19.2c.8-3.1 3.3-5.2 6.5-5.2s5.7 2.1 6.5 5.2" />
    </BaseIcon>
  )
}

const ICONS: Record<StudentNavIconName, (props: IconProps) => ReactElement> = {
  dashboard: DashboardIcon,
  course: CourseIcon,
  live: LiveIcon,
  recordings: RecordingsIcon,
  profile: ProfileIcon,
}

interface NavIconProps {
  name: StudentNavIconName
  className?: string
}

export function NavIcon({ name, className }: NavIconProps) {
  const Icon = ICONS[name]
  return <Icon className={className} width={20} height={20} />
}
