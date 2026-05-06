import { useTheme } from '../contexts/ThemeContext'

export default function ThemeableButton({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  ...props 
}) {
  const { theme } = useTheme()

  const baseStyles = {
    padding: size === 'sm' ? '6px 12px' : size === 'lg' ? '14px 28px' : '10px 20px',
    border: 'none',
    borderRadius: theme.borderRadius,
    fontSize: size === 'sm' ? '12px' : size === 'lg' ? '16px' : '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px'
  }

  const variantStyles = {
    primary: {
      background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.secondary} 100%)`,
      color: 'white',
      boxShadow: theme.shadows.sm
    },
    secondary: {
      background: theme.colors.surface,
      color: theme.colors.text
    },
    success: {
      background: theme.colors.accent,
      color: 'white'
    },
    danger: {
      background: '#ef4444',
      color: 'white'
    }
  }

  const styles = { ...baseStyles, ...variantStyles[variant] }

  return (
    <button style={styles} {...props}>
      {children}
    </button>
  )
}
