import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { isApiError } from '../services/api'
import { studentAuthService } from '../services/studentAuthService'
import type { LoginCredentials, LoginResult, Student } from '../types/student'

interface AuthContextValue {
  student: Student | null
  isAuthenticated: boolean
  /** True while the app exchanges the refresh cookie for a session on load. */
  isRestoringSession: boolean
  login: (credentials: LoginCredentials) => Promise<LoginResult>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function toLoginFailure(error: unknown): LoginResult {
  if (isApiError(error)) {
    // 401 carries only `message`; 422 carries per-field `details` the form
    // maps onto its inputs.
    return { success: false, error: error.message, details: error.details }
  }
  return { success: false, error: 'Something went wrong. Please try again.' }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [student, setStudent] = useState<Student | null>(null)
  const [isRestoringSession, setIsRestoringSession] = useState(true)

  useEffect(() => {
    let cancelled = false

    // restoreSession never rejects — it resolves null when signed out.
    void studentAuthService.restoreSession().then((restored) => {
      if (cancelled) return
      setStudent(restored)
      setIsRestoringSession(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  async function login(credentials: LoginCredentials): Promise<LoginResult> {
    try {
      const authenticated = await studentAuthService.login(credentials)
      setStudent(authenticated)
      return { success: true, student: authenticated }
    } catch (error) {
      return toLoginFailure(error)
    }
  }

  function logout(): void {
    // Fire-and-forget: logout is idempotent server-side, and the local
    // session must end regardless of the network outcome.
    void studentAuthService.logout().catch(() => {})
    setStudent(null)
  }

  return (
    <AuthContext.Provider
      value={{
        student,
        isAuthenticated: student !== null,
        isRestoringSession,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
