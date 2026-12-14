import type { Student } from '../types/student'

/** Shown on the login page when demo mode is on. */
export const DEMO_CREDENTIALS = {
  email: 'demo@marketblueprints.com',
  phone: '+919876543210',
  mPin: '1234',
} as const

export const DEMO_STUDENT: Student = {
  id: 'demo-student-001',
  name: 'Aarav Sharma',
  email: DEMO_CREDENTIALS.email,
}

export const DEMO_ACCESS_TOKEN = 'demo-access-token'

function normalizeIdentifier(identifier: string): string {
  return identifier.trim().toLowerCase().replace(/[\s-]/g, '')
}

export function matchesDemoCredentials(
  identifier: string,
  mPin: string,
): boolean {
  const normalized = normalizeIdentifier(identifier)
  const email = normalizeIdentifier(DEMO_CREDENTIALS.email)
  const phone = normalizeIdentifier(DEMO_CREDENTIALS.phone)

  const identifierOk = normalized === email || normalized === phone
  return identifierOk && mPin === DEMO_CREDENTIALS.mPin
}
