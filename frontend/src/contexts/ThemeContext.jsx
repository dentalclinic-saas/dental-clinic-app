import { createContext, useContext } from 'react'

const ThemeContext = createContext()

export const ThemeProvider = ({ children, theme }) => {
  const defaultTheme = {
    colors: {
      primary: '#667eea',
      secondary: '#764ba2',
      accent: '#10b981',
      background: '#ffffff',
      surface: '#f9fafb',
      text: '#1f2937',
      textSecondary: '#6b7280'
    },
    fonts: {
      heading: 'Inter, sans-serif',
      body: 'Inter, sans-serif'
    },
    spacing: {
      xs: '4px',
      sm: '8px',
      md: '16px',
      lg: '24px',
      xl: '32px'
    },
    borderRadius: '12px',
    shadows: {
      sm: '0 2px 8px rgba(0,0,0,0.1)',
      md: '0 4px 15px rgba(0,0,0,0.15)',
      lg: '0 10px 30px rgba(0,0,0,0.2)'
    }
  }

  const mergedTheme = { ...defaultTheme, ...theme }

  return (
    <ThemeContext.Provider value={{ theme: mergedTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
