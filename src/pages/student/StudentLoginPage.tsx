import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { BrandLogo } from '../../components/brand/BrandLogo'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { DEMO_CREDENTIALS, isDemoMode } from '../../demo'
import {
  hasFormErrors,
  validateLoginForm,
  type LoginFormErrors,
} from '../../utils/validation'
import type { LoginResult } from '../../types/student'
import './StudentLoginPage.css'

export function StudentLoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const demoMode = isDemoMode()

  const [identifier, setIdentifier] = useState('')
  const [mPin, setMpin] = useState('')
  const [showMpin, setShowMpin] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<LoginFormErrors>({})
  const [authError, setAuthError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  /** 422 details land on the matching input; everything else is the banner. */
  function applyLoginFailure(result: LoginResult) {
    const mapped: LoginFormErrors = {}
    const unmapped: string[] = []

    for (const detail of result.details ?? []) {
      if (detail.field === 'identifier' && !mapped.identifier) {
        mapped.identifier = detail.message
      } else if (detail.field === 'mPin' && !mapped.mPin) {
        mapped.mPin = detail.message
      } else {
        unmapped.push(`${detail.field}: ${detail.message}`)
      }
    }

    setFieldErrors(mapped)

    if (unmapped.length > 0) {
      setAuthError(unmapped.join(' '))
    } else if (!mapped.identifier && !mapped.mPin) {
      setAuthError(result.error ?? 'Unable to sign in. Please try again.')
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    setAuthError(null)

    const errors = validateLoginForm(identifier, mPin)
    setFieldErrors(errors)

    if (hasFormErrors(errors)) {
      return
    }

    setIsSubmitting(true)

    try {
      // identifier goes exactly as typed; the server normalizes it.
      const result = await login({ identifier, mPin })

      if (!result.success) {
        applyLoginFailure(result)
        return
      }

      navigate('/student/dashboard', { replace: true })
    } catch {
      setAuthError('Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-page__atmosphere" aria-hidden="true" />

      <main className="login-page__panel">
        <header className="login-page__brand">
          <BrandLogo size="lg" />
          <h1 className="login-page__title">Student Portal</h1>
          <p className="login-page__subtitle">
            Sign in to access your course, live classes, and recordings.
          </p>
        </header>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {authError ? (
            <div className="login-form__alert" role="alert">
              {authError}
            </div>
          ) : null}

          <div className="login-form__field">
            <label htmlFor="student-identifier">Email or phone</label>
            <input
              id="student-identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(event) => {
                setIdentifier(event.target.value)
                if (fieldErrors.identifier) {
                  setFieldErrors((current) => ({
                    ...current,
                    identifier: undefined,
                  }))
                }
                if (authError) setAuthError(null)
              }}
              placeholder="you@example.com or phone number"
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.identifier)}
              aria-describedby={
                fieldErrors.identifier ? 'student-identifier-error' : undefined
              }
            />
            {fieldErrors.identifier ? (
              <p id="student-identifier-error" className="login-form__error">
                {fieldErrors.identifier}
              </p>
            ) : null}
          </div>

          <div className="login-form__field">
            <label htmlFor="student-mpin">mPIN</label>
            <div className="login-form__password-wrap">
              <input
                id="student-mpin"
                name="mPin"
                type={showMpin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                autoComplete="off"
                value={mPin}
                onChange={(event) => {
                  setMpin(event.target.value)
                  if (fieldErrors.mPin) {
                    setFieldErrors((current) => ({
                      ...current,
                      mPin: undefined,
                    }))
                  }
                  if (authError) setAuthError(null)
                }}
                placeholder="4-digit mPIN"
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.mPin)}
                aria-describedby={
                  fieldErrors.mPin ? 'student-mpin-error' : undefined
                }
              />
              <button
                type="button"
                className="login-form__toggle"
                onClick={() => setShowMpin((current) => !current)}
                disabled={isSubmitting}
                aria-label={showMpin ? 'Hide mPIN' : 'Show mPIN'}
              >
                {showMpin ? 'Hide' : 'Show'}
              </button>
            </div>
            {fieldErrors.mPin ? (
              <p id="student-mpin-error" className="login-form__error">
                {fieldErrors.mPin}
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        {demoMode ? (
          <p className="login-page__hint" role="note">
            Demo mode — use <span>{DEMO_CREDENTIALS.email}</span> or{' '}
            <span>{DEMO_CREDENTIALS.phone}</span> with mPIN{' '}
            <span>{DEMO_CREDENTIALS.mPin}</span>
          </p>
        ) : null}
      </main>
    </div>
  )
}
