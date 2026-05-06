// Temas dinámicos cargados desde API
// Ya no se usan temas hardcodeados, ahora se cargan desde el backend

export function applyTheme(theme) {
  if (!theme || !theme.colors) return
  
  const root = document.documentElement
  root.style.setProperty('--primary-color', theme.colors.primary)
  root.style.setProperty('--secondary-color', theme.colors.secondary)
  root.style.setProperty('--accent-color', theme.colors.accent)
  root.style.setProperty('--background-color', theme.colors.background)
  root.style.setProperty('--surface-color', theme.colors.surface)
  root.style.setProperty('--text-color', theme.colors.text)
  root.style.setProperty('--font-family', theme.fontFamily || 'Inter, sans-serif')
  root.style.setProperty('--border-radius', '12px')
}

export function clearTheme() {
  const root = document.documentElement
  root.style.removeProperty('--primary-color')
  root.style.removeProperty('--secondary-color')
  root.style.removeProperty('--accent-color')
  root.style.removeProperty('--background-color')
  root.style.removeProperty('--surface-color')
  root.style.removeProperty('--text-color')
  root.style.removeProperty('--font-family')
}
