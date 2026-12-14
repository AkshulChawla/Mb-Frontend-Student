import type { MouseEventHandler, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import './Button.css'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'live'
  | 'danger'

export type ButtonSize = 'default' | 'large'

interface ButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  fullWidth?: boolean
  disabled?: boolean
  type?: 'button' | 'submit'
  to?: string
  state?: unknown
  className?: string
  children: ReactNode
  onClick?: MouseEventHandler<HTMLButtonElement>
  id?: string
  'aria-label'?: string
  'aria-describedby'?: string
}

function buttonClassName({
  variant = 'primary',
  size = 'default',
  loading = false,
  fullWidth = false,
  className = '',
}: Pick<
  ButtonProps,
  'variant' | 'size' | 'loading' | 'fullWidth' | 'className'
>) {
  return [
    'ui-btn',
    `ui-btn--${variant}`,
    size === 'large' ? 'ui-btn--large' : '',
    fullWidth ? 'ui-btn--full' : '',
    loading ? 'ui-btn--loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

export function Button({
  variant = 'primary',
  size = 'default',
  loading = false,
  fullWidth = false,
  disabled = false,
  type = 'button',
  to,
  state,
  className = '',
  children,
  onClick,
  id,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
}: ButtonProps) {
  const classes = buttonClassName({
    variant,
    size,
    loading,
    fullWidth,
    className,
  })

  const content = (
    <>
      {loading ? <span className="ui-btn__spinner" aria-hidden="true" /> : null}
      {children}
    </>
  )

  const isDisabled = disabled || loading

  if (to && !isDisabled) {
    return (
      <Link
        to={to}
        state={state}
        className={classes}
        id={id}
        aria-label={ariaLabel}
      >
        {content}
      </Link>
    )
  }

  return (
    <button
      id={id}
      type={type}
      className={classes}
      disabled={isDisabled}
      onClick={onClick}
      aria-busy={loading || undefined}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
    >
      {content}
    </button>
  )
}
