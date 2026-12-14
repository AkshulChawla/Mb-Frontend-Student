/** One entry of `error.details`. Non-empty only on 422 validation errors. */
export interface ApiErrorDetail {
  field: string
  message: string
}

interface ApiErrorArgs {
  status: number
  code: string
  message: string
  details?: ApiErrorDetail[]
}

/**
 * Typed error thrown for every failed API call.
 * `message` comes from the server envelope and is safe to render in the UI.
 */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: ApiErrorDetail[]

  constructor({ status, code, message, details = [] }: ApiErrorArgs) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}
