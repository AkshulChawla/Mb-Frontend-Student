export const STUDENT_NAV_ITEMS = [
  {
    to: '/student/dashboard',
    label: 'Dashboard',
    description: 'Your learning home',
    icon: 'dashboard',
    pageTitle: 'Dashboard',
  },
  {
    to: '/student/course',
    label: 'My Course',
    description: 'Course outline and materials',
    icon: 'course',
    pageTitle: 'My Course',
  },
  {
    to: '/student/live-classes',
    label: 'Live Classes',
    description: 'Schedule and join sessions',
    icon: 'live',
    pageTitle: 'Live Classes',
  },
  {
    to: '/student/recordings',
    label: 'Recordings',
    description: 'Rewatch past classes',
    icon: 'recordings',
    pageTitle: 'Recordings',
  },
  {
    to: '/student/profile',
    label: 'Profile',
    description: 'Account and preferences',
    icon: 'profile',
    pageTitle: 'Profile',
  },
] as const

export type StudentNavItem = (typeof STUDENT_NAV_ITEMS)[number]
export type StudentNavIconName = StudentNavItem['icon']

export function getStudentNavItem(pathname: string): StudentNavItem | undefined {
  return STUDENT_NAV_ITEMS.find((item) => item.to === pathname)
}
