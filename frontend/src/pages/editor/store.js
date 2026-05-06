import { useState, useCallback, useRef, useEffect } from 'react'

const MAX_HISTORY = 50
const AUTO_SAVE_DELAY = 3000

export default function useEditorStore({ onSave, initialData }) {
  const [sections, setSections] = useState(initialData?.sections || [])
  const [theme, setTheme] = useState(initialData?.theme || getDefaultTheme())
  const [pageSettings, setPageSettings] = useState(initialData?.pageSettings || getDefaultPageSettings())
  const [selectedId, setSelectedId] = useState(null)
  const [hoveredId, setHoveredId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editingKey, setEditingKey] = useState(null)
  const [editingValue, setEditingValue] = useState('')
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [isSaving, setIsSaving] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [isPublished, setIsPublished] = useState(initialData?.isPublished || false)
  const [previewMode, setPreviewMode] = useState(false)
  const [deviceView, setDeviceView] = useState('desktop')
  const [showTemplates, setShowTemplates] = useState(false)
  const [showComponents, setShowComponents] = useState(false)
  const [activePanel, setActivePanel] = useState('design')
  const [dragOverIndex, setDragOverIndex] = useState(null)
  const [toast, setToast] = useState(null)
  const autoSaveTimer = useRef(null)

  const pushHistory = useCallback(() => {
    const snapshot = { sections: JSON.parse(JSON.stringify(sections)), theme: { ...theme } }
    setHistory(prev => {
      const newHistory = [...prev.slice(0, historyIndex + 1), snapshot]
      return newHistory.slice(-MAX_HISTORY)
    })
    setHistoryIndex(prev => Math.min(prev + 1, MAX_HISTORY - 1))
  }, [sections, theme, historyIndex])

  const undo = useCallback(() => {
    if (historyIndex <= 0) return
    const prevIndex = historyIndex - 1
    const prev = history[prevIndex]
    setSections(JSON.parse(JSON.stringify(prev.sections)))
    setTheme({ ...prev.theme })
    setHistoryIndex(prevIndex)
    setHasUnsavedChanges(true)
    showToast('Deshacer')
  }, [history, historyIndex])

  const redo = useCallback(() => {
    if (historyIndex >= history.length - 1) return
    const nextIndex = historyIndex + 1
    const next = history[nextIndex]
    setSections(JSON.parse(JSON.stringify(next.sections)))
    setTheme({ ...next.theme })
    setHistoryIndex(nextIndex)
    setHasUnsavedChanges(true)
    showToast('Rehacer')
  }, [history, historyIndex])

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 2500)
  }, [])

  const scheduleAutoSave = useCallback(() => {
    setHasUnsavedChanges(true)
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    autoSaveTimer.current = setTimeout(() => {
      handleSave(false)
    }, AUTO_SAVE_DELAY)
  }, [])

  const handleSave = useCallback(async (publish = false) => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    setIsSaving(true)
    try {
      if (onSave) {
        await onSave({ theme, sections, pageSettings, published: publish })
      }
      setIsPublished(publish || isPublished)
      setHasUnsavedChanges(false)
      showToast(publish ? '🚀 Sitio publicado!' : '💾 Guardado', publish ? 'success' : 'info')
    } catch (err) {
      console.error('Save error:', err)
      showToast('❌ Error al guardar', 'error')
    } finally {
      setIsSaving(false)
    }
  }, [theme, sections, pageSettings, onSave, isPublished, showToast])

  // Sections management
  const addSection = useCallback((type) => {
    pushHistory()
    const newSection = {
      type,
      id: `${type}-${Date.now()}`,
      order: sections.length,
      content: getDefaultContent(type),
      styles: getDefaultStyles(type)
    }
    setSections([...sections, newSection])
    setShowComponents(false)
    scheduleAutoSave()
  }, [sections, pushHistory, scheduleAutoSave])

  const insertSection = useCallback((type, index) => {
    pushHistory()
    const newSection = {
      type,
      id: `${type}-${Date.now()}`,
      order: index,
      content: getDefaultContent(type),
      styles: getDefaultStyles(type)
    }
    const newSections = [...sections]
    newSections.splice(index, 0, newSection)
    newSections.forEach((s, i) => s.order = i)
    setSections(newSections)
    setShowComponents(false)
    scheduleAutoSave()
  }, [sections, pushHistory, scheduleAutoSave])

  const removeSection = useCallback((id) => {
    if (sections.length <= 1) return
    pushHistory()
    setSections(sections.filter(s => s.id !== id))
    if (selectedId === id) setSelectedId(null)
    scheduleAutoSave()
  }, [sections, selectedId, pushHistory, scheduleAutoSave])

  const duplicateSection = useCallback((id) => {
    pushHistory()
    const idx = sections.findIndex(s => s.id === id)
    const original = sections[idx]
    const copy = {
      ...original,
      id: `${original.type}-${Date.now()}`,
      content: { ...original.content },
      styles: { ...original.styles }
    }
    const newSections = [...sections]
    newSections.splice(idx + 1, 0, copy)
    newSections.forEach((s, i) => s.order = i)
    setSections(newSections)
    scheduleAutoSave()
  }, [sections, pushHistory, scheduleAutoSave])

  const moveSection = useCallback((fromIndex, toIndex) => {
    if (fromIndex === toIndex) return
    pushHistory()
    const newSections = [...sections]
    const [moved] = newSections.splice(fromIndex, 1)
    newSections.splice(toIndex, 0, moved)
    newSections.forEach((s, i) => s.order = i)
    setSections(newSections)
    scheduleAutoSave()
  }, [sections, pushHistory, scheduleAutoSave])

  const updateSectionContent = useCallback((sectionId, key, value) => {
    setSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, content: { ...s.content, [key]: value } } : s
    ))
    scheduleAutoSave()
  }, [scheduleAutoSave])

  const updateSectionStyle = useCallback((sectionId, key, value) => {
    setSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, styles: { ...s.styles, [key]: value } } : s
    ))
    scheduleAutoSave()
  }, [scheduleAutoSave])

  const updateSectionStyles = useCallback((sectionId, updates) => {
    setSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, styles: { ...s.styles, ...updates } } : s
    ))
    scheduleAutoSave()
  }, [scheduleAutoSave])

  // Theme management
  const updateTheme = useCallback((updates) => {
    setTheme(prev => {
      const newTheme = { ...prev }
      Object.keys(updates).forEach(key => {
        if (key === 'colors') {
          newTheme.colors = { ...(prev.colors || {}), ...updates.colors }
        } else {
          newTheme[key] = updates[key]
        }
      })
      return newTheme
    })
    scheduleAutoSave()
  }, [scheduleAutoSave])

  const exportDesign = useCallback(() => {
    const data = JSON.stringify({ theme, sections, pageSettings }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `design-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('📤 Diseño exportado')
  }, [theme, sections, pageSettings, showToast])

  const importDesign = useCallback((file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result)
        pushHistory()
        if (data.theme) setTheme(data.theme)
        if (data.sections) setSections(data.sections.map((s, i) => ({ ...s, order: i })))
        if (data.pageSettings) setPageSettings(data.pageSettings)
        setHasUnsavedChanges(true)
        showToast('📥 Diseño importado exitosamente')
      } catch (err) {
        console.error('Import error:', err)
        showToast('❌ Error al importar: archivo inválido', 'error')
      }
    }
    reader.readAsText(file)
  }, [pushHistory, setPageSettings, showToast])

  const applyTemplate = useCallback((template) => {
    pushHistory()
    setTheme(template.theme)
    setSections(template.sections.map((s, i) => ({ ...s, order: i, id: `${s.type}-${Date.now()}-${i}` })))
    setShowTemplates(false)
    setHasUnsavedChanges(true)
    showToast(`✨ Plantilla "${template.name}" aplicada`)
  }, [pushHistory, showToast])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') { e.preventDefault(); undo() }
        if (e.key === 'y') { e.preventDefault(); redo() }
        if (e.key === 's') { e.preventDefault(); handleSave(false) }
        if (e.key === 'Enter') { e.preventDefault(); handleSave(true) }
      }
      if (e.key === 'Delete' && selectedId && !editingId) {
        e.preventDefault()
        removeSection(selectedId)
      }
      if (e.key === 'Escape') {
        setSelectedId(null)
        setPreviewMode(false)
        setShowTemplates(false)
        setShowComponents(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [undo, redo, handleSave, selectedId, editingId, removeSection])

  // Cleanup auto-save timer
  useEffect(() => {
    return () => { if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current) }
  }, [])

  return {
    sections, theme, pageSettings, setPageSettings,
    selectedId, setSelectedId, hoveredId, setHoveredId,
    editingId, setEditingId, editingKey, setEditingKey, editingValue, setEditingValue,
    history, historyIndex, canUndo: historyIndex > 0, canRedo: historyIndex < history.length - 1,
    undo, redo,
    isSaving, hasUnsavedChanges, isPublished, setIsPublished,
    previewMode, setPreviewMode, deviceView, setDeviceView,
    showTemplates, setShowTemplates, showComponents, setShowComponents,
    activePanel, setActivePanel, dragOverIndex, setDragOverIndex,
    toast, showToast,
    addSection, insertSection, removeSection, duplicateSection, moveSection,
    updateSectionContent, updateSectionStyle, updateSectionStyles,
    updateTheme, applyTemplate, handleSave,
    exportDesign, importDesign
  }
}

// ─── Defaults ───

function getDefaultTheme() {
  return {
    colors: { primary: '#2563eb', secondary: '#1e40af', accent: '#10b981', background: '#ffffff', text: '#1e293b', surface: '#f8fafc' },
    fontFamily: 'Inter, sans-serif',
    borderRadius: '12px',
    shadowIntensity: 8,
    sectionSpacing: '80px'
  }
}

function getDefaultPageSettings() {
  return {
    title: 'Mi Clínica Dental',
    description: 'Clínica dental profesional con la mejor tecnología',
    favicon: '',
    customDomain: '',
    ogImage: '',
    analyticsId: '',
    googleMapsUrl: ''
  }
}

function getDefaultContent(type) {
  const defaults = {
    hero: { title: 'Tu Sonrisa, Nuestra Prioridad', subtitle: 'Cuidamos tu salud dental con tecnología de última generación y un equipo de profesionales dedicados a tu bienestar', buttonText: 'Agendar Cita', secondaryButtonText: 'Ver Servicios' },
    navbar: { logoText: 'DentalCare', links: 'Servicios,Nosotros,Testimonios,Contacto', buttonText: 'Agendar' },
    stats: {},
    services: { title: 'Nuestros Servicios', subtitle: 'Ofrecemos una amplia gama de tratamientos dentales para toda la familia', items: 'Limpieza Dental,Ortodoncia,Blanqueamiento,Implantes,Pediatría,Cirugía' },
    about: { title: '¿Por Qué Elegirnos?', description: 'Con más de 15 años de experiencia, somos líderes en cuidado dental. Nuestro equipo de especialistas utiliza la tecnología más avanzada para garantizar resultados excepcionales.', imageType: 'gradient' },
    testimonials: { title: 'Lo Que Dicen Nuestros Pacientes', subtitle: 'Miles de sonrisas satisfechas nos respaldan' },
    team: { title: 'Nuestro Equipo', subtitle: 'Profesionales dedicados a tu salud dental' },
    gallery: { title: 'Nuestras Instalaciones', subtitle: 'Un espacio moderno y acogedor para ti' },
    faq: { title: 'Preguntas Frecuentes', subtitle: 'Resolvemos tus dudas' },
    contact: { title: 'Contáctanos', subtitle: 'Estamos aquí para ayudarte', address: 'Calle 100 #15-20, Bogotá', phone: '+57 300 123 4567', email: 'info@dentalcare.com', schedule: 'L-V: 8AM-6PM, S: 8AM-1PM' },
    cta: { title: '¿Listo Para Tu Mejor Sonrisa?', subtitle: 'Agenda tu primera consulta gratuita hoy', buttonText: 'Reservar Ahora' },
    booking: { title: 'Reserva Tu Cita', subtitle: 'Selecciona la fecha y hora que prefieras' },
    map: { title: 'Encuéntranos', subtitle: 'Visítanos en nuestra clínica' },
    social: { title: 'Síguenos', subtitle: 'Conéctate con nosotros en redes sociales' },
    footer: { companyName: 'DentalCare', copyright: '© 2026 DentalCare. Todos los derechos reservados.', links: 'Servicios,Nosotros,Contacto,Política de Privacidad', phone: '+57 300 123 4567', email: 'info@dentalcare.com' }
  }
  return defaults[type] || { title: 'Nueva Sección' }
}

function getDefaultStyles(type) {
  return {
    padding: type === 'hero' ? '120px 24px' : '80px 24px',
    bgColor: 'transparent',
    textAlign: 'center',
    hidden: false,
    animation: 'fade-up',
    overlay: type === 'hero' ? 'dark' : 'none',
    backgroundImage: '',
    borderRadius: '0px',
    borderStyle: 'none',
    borderColor: 'transparent'
  }
}
