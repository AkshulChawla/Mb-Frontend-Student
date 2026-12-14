import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { BrandLogo } from '../../components/brand/BrandLogo'
import { Button } from '../../components/ui/Button'
import { isApiError, type ApiError } from '../../services/api'
import { studentAuthService } from '../../services/studentAuthService'
import {
  hasFormErrors,
  validateSetupMpinForm,
  type SetupMpinFormErrors,
} from '../../utils/validation'
import './StudentLoginPage.css'

/**
 * Shown for a missing ?token= as well — same wording as the API's
 * INVALID_SETUP_TOKEN so expired / used / absent are indistinguishable.
 */
const SETUP_TOKEN_ERROR = 'Invalid or expired setup token.'

const REDIRECT_DELAY_MS = 1800

export function StudentSetupMpinPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const hasToken = token.length > 0

  const [mPin, setMpin] = useState('')
  const [confirmMpin, setConfirmMpin] = useState('')
  const [showMpin, setShowMpin] = useState(false)
  const [showConfirmMpin, setShowConfirmMpin] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<SetupMpinFormErrors>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    if (!isComplete) return

    const timer = window.setTimeout(() => {
      navigate('/student/login', { replace: true })
    }, REDIRECT_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [isComplete, navigate])

  /** 422 mPin details land on the input; everything else is the banner. */
  function applyApiFailure(error: ApiError) {
    const mapped: SetupMpinFormErrors = {}
    const unmapped: string[] = []

    for (const detail of error.details) {
      if (detail.field === 'mPin' && !mapped.mPin) {
        mapped.mPin = detail.message
      } else {
        unmapped.push(`${detail.field}: ${detail.message}`)
      }
    }

    setFieldErrors(mapped)

    if (unmapped.length > 0) {
      setApiError(unmapped.join(' '))
    } else if (!mapped.mPin) {
      setApiError(error.message)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || !hasToken) return

    setApiError(null)

    const errors = validateSetupMpinForm(mPin, confirmMpin)
    setFieldErrors(errors)

    if (hasFormErrors(errors)) {
      return
    }

    setIsSubmitting(true)

    try {
      // Success grants no token, no session, no cookie — just go sign in.
      await studentAuthService.setupMpin({ token, mPin })
      setIsComplete(true)
    } catch (error) {
      if (isApiError(error)) {
        applyApiFailure(error)
      } else {
        setApiError('Something went wrong. Please try again.')
      }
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
          <h1 className="login-page__title">Set your mPIN</h1>
          <p className="login-page__subtitle">
            Create the 4-digit mPIN you will use to sign in to the Student
            Portal.
          </p>
        </header>

        {isComplete ? (
          <div className="login-form">
            <div className="login-form__success" role="status">
              mPIN set. Sign in.
            </div>
            <Button variant="primary" fullWidth to="/student/login">
              Go to sign in
            </Button>
          </div>
        ) : !hasToken ? (
          <div className="login-form">
            <div className="login-form__alert" role="alert">
              {SETUP_TOKEN_ERROR}
            </div>
            <Button variant="primary" fullWidth to="/student/login">
              Go to sign in
            </Button>
          </div>
        ) : (
          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {apiError ? (
              <div className="login-form__alert" role="alert">
                {apiError}
              </div>
            ) : null}

            <div className="login-form__field">
              <label htmlFor="setup-mpin">mPIN</label>
              <div className="login-form__password-wrap">
                <input
                  id="setup-mpin"
                  name="mPin"
                  type={showMpin ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="new-password"
                  value={mPin}
                  onChange={(event) => {
                    setMpin(event.target.value)
                    if (fieldErrors.mPin) {
                      setFieldErrors((current) => ({
                        ...current,
                        mPin: undefined,
                      }))
                    }
                    if (apiError) setApiError(null)
                  }}
                  placeholder="4-digit mPIN"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.mPin)}
                  aria-describedby={
                    fieldErrors.mPin ? 'setup-mpin-error' : undefined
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
                <p id="setup-mpin-error" className="login-form__error">
                  {fieldErrors.mPin}
                </p>
              ) : null}
            </div>

            <div className="login-form__field">
              <label htmlFor="setup-mpin-confirm">Confirm mPIN</label>
              <div className="login-form__password-wrap">
                <input
                  id="setup-mpin-confirm"
                  name="confirmMpin"
                  type={showConfirmMpin ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="new-password"
                  value={confirmMpin}
                  onChange={(event) => {
                    setConfirmMpin(event.target.value)
                    if (fieldErrors.confirmMpin) {
                      setFieldErrors((current) => ({
                        ...current,
                        confirmMpin: undefined,
                      }))
                    }
                    if (apiError) setApiError(null)
                  }}
                  placeholder="Re-enter your mPIN"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.confirmMpin)}
                  aria-describedby={
                    fieldErrors.confirmMpin
                      ? 'setup-mpin-confirm-error'
                      : undefined
                  }
                />
                <button
                  type="button"
                  className="login-form__toggle"
                  onClick={() => setShowConfirmMpin((current) => !current)}
                  disabled={isSubmitting}
                  aria-label={showConfirmMpin ? 'Hide mPIN' : 'Show mPIN'}
                >
                  {showConfirmMpin ? 'Hide' : 'Show'}
                </button>
              </div>
              {fieldErrors.confirmMpin ? (
                <p id="setup-mpin-confirm-error" className="login-form__error">
                  {fieldErrors.confirmMpin}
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
              {isSubmitting ? 'Setting mPIN…' : 'Set mPIN'}
            </Button>
          </form>
        )}

        {!isComplete ? (
          <p className="login-page__hint">
            Already set your mPIN? <Link to="/student/login">Sign in</Link>
          </p>
        ) : null}
      </main>
    </div>
  )
}
