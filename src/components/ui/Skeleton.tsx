import './Skeleton.css'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return <span className={`skeleton ${className}`.trim()} />
}

interface PageSkeletonProps {
  variant?: 'dashboard' | 'stack' | 'profile'
}

export function PageSkeleton({ variant = 'stack' }: PageSkeletonProps) {
  const body =
    variant === 'dashboard' || variant === 'profile' ? (
      <div className="page-skeleton" aria-hidden="true">
        <div className="page-skeleton__hero">
          <Skeleton className="skeleton--title" />
          <Skeleton className="skeleton--line" />
          <Skeleton className="skeleton--line skeleton--line-short" />
        </div>
        <div className="page-skeleton__grid">
          <div className="page-skeleton__column">
            <Skeleton className="skeleton--card" />
            <Skeleton className="skeleton--card" />
          </div>
          <div className="page-skeleton__column">
            <Skeleton className="skeleton--card skeleton--aside" />
            <Skeleton className="skeleton--card skeleton--aside" />
          </div>
        </div>
      </div>
    ) : (
      <div className="page-skeleton" aria-hidden="true">
        <div className="page-skeleton__hero">
          <Skeleton className="skeleton--title" />
          <Skeleton className="skeleton--line" />
          <Skeleton className="skeleton--line skeleton--line-short" />
        </div>
        <Skeleton className="skeleton--card" />
        <Skeleton className="skeleton--card skeleton--aside" />
      </div>
    )

  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading page content</span>
      {body}
    </div>
  )
}
