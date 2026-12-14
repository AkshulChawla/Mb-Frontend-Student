import type { ReactNode } from 'react'
import { Button } from './Button'
import './PageState.css'

interface PageLoadingProps {
  message?: string
}

export function PageLoading({ message = 'Loading…' }: PageLoadingProps) {
  return (
    <div className="page-state page-state--loading" role="status">
      <div className="page-state__spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  )
}

interface PageErrorProps {
  title?: string
  message: string
  onRetry: () => void
}

export function PageError({
  title = 'Something went wrong',
  message,
  onRetry,
}: PageErrorProps) {
  return (
    <div className="page-state page-state--error" role="alert">
      <h2>{title}</h2>
      <p>{message}</p>
      <Button variant="primary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

interface PageEmptyProps {
  title: string
  message: string
  action?: ReactNode
}

export function PageEmpty({ title, message, action }: PageEmptyProps) {
  return (
    <div className="page-state page-state--empty" role="status">
      <h2>{title}</h2>
      <p>{message}</p>
      {action}
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="empty-state" role="status">
      <p className="empty-state__title">{title}</p>
      {description ? <p className="empty-state__hint">{description}</p> : null}
      {action ? <div className="empty-state__action">{action}</div> : null}
    </div>
  )
}
