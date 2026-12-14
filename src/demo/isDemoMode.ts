/**
 * Demo mode bypasses the real `/api/student/*` backend with in-app
 * credentials and sample data. Real API services stay intact — they are
 * only skipped when this flag is true.
 *
 * Set `VITE_DEMO_MODE=true` at build time (e.g. AWS env) to enable.
 */
export function isDemoMode(): boolean {
  return import.meta.env.VITE_DEMO_MODE === 'true'
}
