/** Exactly 4 digits — the API contract for mPIN (anything else is a 422). */
export const MPIN_PATTERN = /^\d{4}$/

export type LoginFormErrors = {
  identifier?: string
  mPin?: string
}

export type SetupMpinFormErrors = {
  mPin?: string
  confirmMpin?: string
}

function validateMpin(mPin: string): string | undefined {
  if (!mPin) {
    return 'mPIN is required.'
  }
  if (!MPIN_PATTERN.test(mPin)) {
    return 'mPIN must be exactly 4 digits.'
  }
  return undefined
}

/**
 * `identifier` is email or phone and is sent exactly as typed — the trim
 * here only detects blank input, it never changes what is submitted.
 */
export function validateLoginForm(
  identifier: string,
  mPin: string,
): LoginFormErrors {
  const errors: LoginFormErrors = {}

  if (!identifier.trim()) {
    errors.identifier = 'Email or phone is required.'
  }

  const mPinError = validateMpin(mPin)
  if (mPinError) {
    errors.mPin = mPinError
  }

  return errors
}

export function validateSetupMpinForm(
  mPin: string,
  confirmMpin: string,
): SetupMpinFormErrors {
  const errors: SetupMpinFormErrors = {}

  const mPinError = validateMpin(mPin)
  if (mPinError) {
    errors.mPin = mPinError
  }

  if (!confirmMpin) {
    errors.confirmMpin = 'Confirm your mPIN.'
  } else if (mPin && confirmMpin !== mPin) {
    errors.confirmMpin = 'mPINs do not match.'
  }

  return errors
}

export function hasFormErrors(
  errors: Record<string, string | undefined>,
): boolean {
  return Object.values(errors).some(Boolean)
}
