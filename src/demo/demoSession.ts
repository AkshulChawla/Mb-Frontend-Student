import { accessTokenStore } from '../services/api'
import type { Student } from '../types/student'
import { DEMO_ACCESS_TOKEN, DEMO_STUDENT } from './demoCredentials'

const DEMO_SESSION_KEY = 'student_portal_demo_session'

interface DemoSessionPayload {
  student: Student
}

/**
 * Demo-only session persistence. Real auth never writes tokens to storage;
 * demo mode needs a reload-safe session so the AWS demo survives refresh.
 */
export const demoSession = {
  save(student: Student = DEMO_STUDENT): void {
    accessTokenStore.set(DEMO_ACCESS_TOKEN)
    try {
      const payload: DemoSessionPayload = { student }
      sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(payload))
    } catch {
      // Storage unavailable — in-memory token still works for this tab load.
    }
  },

  clear(): void {
    accessTokenStore.clear()
    try {
      sessionStorage.removeItem(DEMO_SESSION_KEY)
    } catch {
      // ignore
    }
  },

  restore(): Student | null {
    try {
      const raw = sessionStorage.getItem(DEMO_SESSION_KEY)
      if (!raw) return null
      const parsed = JSON.parse(raw) as DemoSessionPayload
      if (!parsed?.student?.id || !parsed.student.email) return null
      accessTokenStore.set(DEMO_ACCESS_TOKEN)
      return parsed.student
    } catch {
      return null
    }
  },
}
