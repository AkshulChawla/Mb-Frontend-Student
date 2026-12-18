import './BrandLogo.css'

interface BrandLogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function BrandLogo({ className = '', size = 'lg' }: BrandLogoProps) {
  return (
    <img
      src="/market-blueprints-icon.png"
      alt="Market Blueprints"
      className={`brand-logo brand-logo--${size} ${className}`.trim()}
    />
  )
}
