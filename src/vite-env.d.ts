/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API origin, e.g. http://localhost:4000. Empty string = same origin. */
  readonly VITE_API_BASE_URL?: string
  /**
   * When `"true"`, the app uses in-app demo credentials and sample data
   * instead of calling `/api/student/*`. Real API code stays intact.
   */
  readonly VITE_DEMO_MODE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
