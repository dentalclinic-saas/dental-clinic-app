import { useState, useRef, useCallback, useEffect } from 'react'
import axios from 'axios'
import useEditorStore from './store'
import templates from './templates'

const API_URL = 'http://localhost:8080/api/v1'

const ANIMATION_CSS = `
@keyframes fadeUp { from { opacity:0; transform:translateY(30px) } to { opacity:1; transform:translateY(0) } }
@keyframes fadeLeft { from { opacity:0; transform:translateX(-30px) } to { opacity:1; transform:translateX(0) } }
@keyframes fade { from { opacity:0 } to { opacity:1 } }
@keyframes zoom { from { opacity:0; transform:scale(0.9) } to { opacity:1; transform:scale(1) } }
@keyframes bounce { 0%,100% { transform:translateY(0) } 50% { transform:translateY(-10px) } }
.section-animate { animation-fill-mode: both }
.section-animate[data-anim="fade-up"] { animation: fadeUp 0.7s ease-out }
.section-animate[data-anim="fade-left"] { animation: fadeLeft 0.7s ease-out }
.section-animate[data-anim="fade"] { animation: fade 0.6s ease-out }
.section-animate[data-anim="zoom"] { animation: zoom 0.5s ease-out }
.section-animate[data-anim="bounce"] { animation: bounce 0.8s ease-out }
@keyframes slideUp { from { opacity:0; transform:translate(-50%,20px) } to { opacity:1; transform:translate(-50%,0) } }
`

const COMPONENTS = [
  { type: 'hero', name: 'Hero', icon: '🏠', category: 'Esencial' },
  { type: 'navbar', name: 'Navegación', icon: '🧭', category: 'Esencial' },
  { type: 'stats', name: 'Estadísticas', icon: '📊', category: 'Esencial' },
  { type: 'services', name: 'Servicios', icon: '💼', category: 'Contenido' },
  { type: 'about', name: 'Nosotros', icon: '📖', category: 'Contenido' },
  { type: 'testimonials', name: 'Testimonios', icon: '⭐', category: 'Contenido' },
  { type: 'team', name: 'Equipo', icon: '👥', category: 'Contenido' },
  { type: 'gallery', name: 'Galería', icon: '🖼️', category: 'Contenido' },
  { type: 'faq', name: 'FAQ', icon: '❓', category: 'Contenido' },
  { type: 'contact', name: 'Contacto', icon: '📞', category: 'Acción' },
  { type: 'cta', name: 'Llamada Acción', icon: '📣', category: 'Acción' },
  { type: 'booking', name: 'Reservas', icon: '📅', category: 'Acción' },
  { type: 'map', name: 'Mapa', icon: '🗺️', category: 'Acción' },
  { type: 'social', name: 'Redes', icon: '📱', category: 'Acción' },
  { type: 'footer', name: 'Footer', icon: '🔻', category: 'Esencial' }
]

const FONTS = [
  { name: 'Inter', value: 'Inter, sans-serif' },
  { name: 'Poppins', value: 'Poppins, sans-serif' },
  { name: 'Montserrat', value: 'Montserrat, sans-serif' },
  { name: 'Roboto', value: 'Roboto, sans-serif' },
  { name: 'Playfair', value: 'Playfair Display, serif' },
  { name: 'Lora', value: 'Lora, serif' },
  { name: 'Nunito', value: 'Nunito, sans-serif' },
  { name: 'DM Sans', value: 'DM Sans, sans-serif' }
]

export default function VisualEditor({ clinic }) {
  const editorRef = useRef(null)

  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = ANIMATION_CSS
    document.head.appendChild(style)
    return () => { if (document.head.contains(style)) document.head.removeChild(style) }
  }, [])

  const {
    sections, theme, pageSettings, setPageSettings,
    selectedId, setSelectedId, hoveredId, setHoveredId,
    editingId, setEditingId, editingKey, setEditingKey, editingValue, setEditingValue,
    canUndo, canRedo, undo, redo,
    isSaving, hasUnsavedChanges, isPublished,
    previewMode, setPreviewMode, deviceView, setDeviceView,
    showTemplates, setShowTemplates, showComponents, setShowComponents,
    activePanel, setActivePanel, dragOverIndex, setDragOverIndex,
    toast,
    addSection, insertSection, removeSection, duplicateSection, moveSection,
    updateSectionContent, updateSectionStyle, updateSectionStyles,
    updateTheme, applyTemplate, handleSave,
    exportDesign, importDesign
  } = useEditorStore({
    onSave: async (data) => {
      const token = localStorage.getItem('token')
      await axios.post(`${API_URL}/website-design`, data, {
        headers: { Authorization: `Bearer ${token}`, 'X-Tenant-ID': 'demo' }
      })
    }
  })

  const c = theme.colors || {}
  const selectedSection = sections.find(s => s.id === selectedId)

  if (previewMode) {
    return <Preview sections={sections} theme={theme} onClose={() => setPreviewMode(false)} />
  }

  if (showTemplates) {
    return <TemplatesView templates={templates} onSelect={applyTemplate} onClose={() => setShowTemplates(false)} />
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 64px)', background: '#0f172a', overflow: 'hidden', position: 'relative' }}>
      {/* ═══ TOP TOOLBAR ═══ */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, height: '56px', background: '#1e293b', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px' }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '16px' }}>
          <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>🎨</div>
          <span style={{ fontSize: '14px', fontWeight: '700', color: '#f1f5f9' }}>Editor Web</span>
        </div>

        <div style={{ width: '1px', height: '32px', background: '#334155' }} />

        {/* Undo/Redo */}
        <button onClick={undo} disabled={!canUndo} style={toolbarBtn(!canUndo)}>↩</button>
        <button onClick={redo} disabled={!canRedo} style={toolbarBtn(!canRedo)}>↪</button>

        <div style={{ width: '1px', height: '32px', background: '#334155' }} />

        {/* Device view */}
        <div style={{ display: 'flex', background: '#0f172a', borderRadius: '8px', padding: '2px', gap: '2px' }}>
          {[{ id: 'desktop', icon: '🖥️' }, { id: 'tablet', icon: '📱' }, { id: 'mobile', icon: '📲' }].map(v => (
            <button key={v.id} onClick={() => setDeviceView(v.id)} style={{ padding: '6px 10px', background: deviceView === v.id ? '#3b82f6' : 'transparent', border: 'none', borderRadius: '6px', fontSize: '14px', cursor: 'pointer', transition: 'all 0.15s' }}>{v.icon}</button>
          ))}
        </div>

        <div style={{ width: '1px', height: '32px', background: '#334155' }} />

        {/* Templates & Components */}
        <button onClick={() => setShowTemplates(true)} style={toolbarBtn(false)}>📋 Plantillas</button>
        <button onClick={() => setShowComponents(true)} style={toolbarBtn(false)}>+ Bloque</button>

        <div style={{ width: '1px', height: '32px', background: '#334155' }} />

        {/* Export/Import */}
        <button onClick={exportDesign} style={toolbarBtn(false)}>📤</button>
        <label style={{ ...toolbarBtn(false), cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
          📥
          <input type="file" accept=".json" onChange={(e) => { const f = e.target.files[0]; if (f) importDesign(f); e.target.value = '' }} style={{ display: 'none' }} />
        </label>

        <div style={{ flex: 1 }} />

        {/* Status */}
        {hasUnsavedChanges && <span style={{ fontSize: '11px', color: '#f59e0b' }}>● Sin guardar</span>}
        {isSaving && <span style={{ fontSize: '11px', color: '#3b82f6' }}>Guardando...</span>}
        {isPublished && !hasUnsavedChanges && <span style={{ fontSize: '11px', color: '#10b981' }}>✅ Publicado</span>}

        {/* Preview & Save */}
        <button onClick={() => setPreviewMode(true)} style={toolbarBtn(false)}>👁️ Vista Previa</button>
        <button onClick={() => handleSave(false)} style={{ ...toolbarBtn(false), background: '#334155', color: '#f1f5f9' }}>
          {isSaving ? '...' : '💾 Guardar'}
        </button>
        <button onClick={() => handleSave(true)} style={{ padding: '8px 16px', background: isPublished ? '#10b981' : 'linear-gradient(135deg, #f59e0b, #d97706)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.15s' }}>
          🚀 {isPublished ? 'Publicado' : 'Publicar'}
        </button>
      </div>

      {/* ═══ LEFT PANEL - Sections ═══ */}
      <div style={{ width: '260px', marginTop: '56px', background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 56px)' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid #334155' }}>
          <h3 style={{ fontSize: '12px', fontWeight: '700', color: '#f1f5f9', margin: 0 }}>📐 Secciones</h3>
          <p style={{ fontSize: '10px', color: '#64748b', margin: '4px 0 0' }}>{sections.length} bloques • Arrastra para reordenar</p>
        </div>
        <div style={{ flex: 1, overflow: 'auto', padding: '8px' }}>
          {sections.map((section, index) => {
            const comp = COMPONENTS.find(x => x.type === section.type)
            return (
              <div
                key={section.id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData('text/plain', index)}
                onDragOver={(e) => { e.preventDefault(); setDragOverIndex(index) }}
                onDragLeave={() => setDragOverIndex(null)}
                onDrop={(e) => { e.preventDefault(); const from = parseInt(e.dataTransfer.getData('text/plain')); moveSection(from, index); setDragOverIndex(null) }}
                onClick={() => setSelectedId(section.id)}
                onMouseEnter={() => setHoveredId(section.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', marginBottom: '4px',
                  background: selectedId === section.id ? 'rgba(59,130,246,0.15)' : hoveredId === section.id ? 'rgba(255,255,255,0.05)' : 'transparent',
                  border: dragOverIndex === index ? '2px dashed #3b82f6' : selectedId === section.id ? '1px solid rgba(59,130,246,0.4)' : '1px solid transparent',
                  cursor: 'grab', fontSize: '12px', color: selectedId === section.id ? '#f1f5f9' : '#94a3b8',
                  transition: 'all 0.15s ease'
                }}
              >
                <span style={{ fontSize: '16px', width: '20px', textAlign: 'center' }}>{comp?.icon || '📦'}</span>
                <span style={{ flex: 1, fontWeight: selectedId === section.id ? '600' : '400' }}>{comp?.name || section.type}</span>
                <div style={{ display: 'flex', gap: '2px' }}>
                  <button onClick={(e) => { e.stopPropagation(); moveSection(index, index - 1) }} style={{ width: '16px', height: '16px', background: 'none', border: 'none', color: '#64748b', fontSize: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} disabled={index === 0}>↑</button>
                  <button onClick={(e) => { e.stopPropagation(); moveSection(index, index + 1) }} style={{ width: '16px', height: '16px', background: 'none', border: 'none', color: '#64748b', fontSize: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} disabled={index === sections.length - 1}>↓</button>
                  <button onClick={(e) => { e.stopPropagation(); duplicateSection(section.id) }} style={{ width: '16px', height: '16px', background: 'none', border: 'none', color: '#60a5fa', fontSize: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>⧉</button>
                  <button onClick={(e) => { e.stopPropagation(); removeSection(section.id) }} style={{ width: '16px', height: '16px', background: 'none', border: 'none', color: '#f87171', fontSize: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                </div>
              </div>
            )
          })}
        </div>
        <div style={{ padding: '12px', borderTop: '1px solid #334155' }}>
          <button onClick={() => setShowComponents(true)} style={{ width: '100%', padding: '10px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>+ Agregar Bloque</button>
        </div>
      </div>

      {/* ═══ CENTER - Canvas ═══ */}
      <div style={{ flex: 1, marginTop: '56px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 56px)' }}>
        <div style={{ flex: 1, overflow: 'auto', background: '#0f172a', display: 'flex', justifyContent: 'center', padding: '24px' }}>
          <div ref={editorRef} style={{
            width: deviceView === 'mobile' ? '375px' : deviceView === 'tablet' ? '768px' : '100%',
            maxWidth: deviceView === 'desktop' ? '1024px' : 'none',
            background: c.background || '#ffffff', borderRadius: '12px', overflow: 'hidden',
            boxShadow: '0 25px 80px rgba(0,0,0,0.5)', fontFamily: theme.fontFamily || 'Inter, sans-serif',
            transition: 'all 0.3s ease'
          }}>
            {sections.map((section, index) => (
              <div
                key={section.id}
                onClick={(e) => { e.stopPropagation(); setSelectedId(section.id) }}
                onMouseEnter={() => setHoveredId(section.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  position: 'relative',
                  outline: selectedId === section.id ? '2px solid #3b82f6' : hoveredId === section.id ? '2px solid rgba(59,130,246,0.4)' : '2px solid transparent',
                  outlineOffset: '-2px',
                  transition: 'outline 0.15s ease'
                }}
              >
                {/* Hover label */}
                {hoveredId === section.id && selectedId !== section.id && (
                  <div style={{ position: 'absolute', top: '8px', left: '8px', zIndex: 50, background: '#1e293b', color: '#f1f5f9', padding: '4px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: '600', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
                    {COMPONENTS.find(x => x.type === section.type)?.icon} {COMPONENTS.find(x => x.type === section.type)?.name}
                  </div>
                )}
                <CanvasSection section={section} theme={theme} colors={c} selectedId={selectedId}
                  editingId={editingId} setEditingId={setEditingId} editingKey={editingKey} setEditingKey={setEditingKey}
                  editingValue={editingValue} setEditingValue={setEditingValue}
                  updateSectionContent={updateSectionContent} clinic={clinic} />
              </div>
            ))}
            {/* Add section drop zones */}
            {sections.map((_, index) => (
              <div
                key={`drop-${index}`}
                onDragOver={(e) => { e.preventDefault(); setDragOverIndex(index + 0.5) }}
                onDragLeave={() => setDragOverIndex(null)}
                onDrop={(e) => { e.preventDefault(); /* handled by insertSection */ }}
                onClick={() => setShowComponents(true)}
                style={{ height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', borderTop: dragOverIndex === index + 0.5 ? '2px solid #3b82f6' : '2px dashed transparent', background: dragOverIndex === index + 0.5 ? 'rgba(59,130,246,0.1)' : 'transparent' }}
              >
                {dragOverIndex === index + 0.5 && <span style={{ fontSize: '10px', color: '#3b82f6', fontWeight: '600' }}>Soltar aquí</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ RIGHT PANEL - Properties ═══ */}
      <div style={{ width: '320px', marginTop: '56px', background: '#1e293b', borderLeft: '1px solid #334155', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 56px)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid #334155' }}>
          {[{ id: 'design', label: '🎨 Diseño' }, { id: 'content', label: '📝 Contenido' }, { id: 'style', label: '✨ Estilo' }, { id: 'page', label: '⚙️ Página' }].map(tab => (
            <button key={tab.id} onClick={() => setActivePanel(tab.id)} style={{ flex: 1, padding: '10px', background: activePanel === tab.id ? 'rgba(59,130,246,0.15)' : 'transparent', border: 'none', borderBottom: activePanel === tab.id ? '2px solid #3b82f6' : '2px solid transparent', fontSize: '10px', color: activePanel === tab.id ? '#f1f5f9' : '#64748b', cursor: 'pointer', fontWeight: activePanel === tab.id ? '600' : '400', transition: 'all 0.15s' }}>{tab.label}</button>
          ))}
        </div>
        <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
          {activePanel === 'design' && <DesignPanel theme={theme} updateTheme={updateTheme} colors={c} />}
          {activePanel === 'content' && selectedSection && <ContentPanel section={selectedSection} updateSectionContent={updateSectionContent} />}
          {activePanel === 'content' && !selectedSection && <EmptyState text="Selecciona una sección para editar su contenido" />}
          {activePanel === 'style' && selectedSection && <StylePanel section={selectedSection} updateSectionStyles={updateSectionStyles} updateSectionStyle={updateSectionStyle} />}
          {activePanel === 'style' && !selectedSection && <EmptyState text="Selecciona una sección para editar sus estilos" />}
          {activePanel === 'page' && <PageSettingsPanel pageSettings={pageSettings} setPageSettings={setPageSettings} exportDesign={exportDesign} importDesign={importDesign} />}
        </div>
      </div>

      {/* ═══ COMPONENT PICKER MODAL ═══ */}
      {showComponents && (
        <ComponentPicker onClose={() => setShowComponents(false)} onAdd={addSection} sections={sections} />
      )}

      {/* ═══ TOAST NOTIFICATION ═══ */}
      {toast && (
        <div style={{ position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)', background: '#1e293b', color: '#f1f5f9', padding: '12px 24px', borderRadius: '12px', boxShadow: '0 10px 40px rgba(0,0,0,0.4)', fontSize: '13px', fontWeight: '600', zIndex: 10000, border: '1px solid #334155', animation: 'slideUp 0.3s ease' }}>
          {toast.message}
        </div>
      )}
    </div>
  )
}

// ─── Design Panel ───
function DesignPanel({ theme, updateTheme, colors }) {
  const presets = [
    { name: 'Azul', primary: '#2563eb', secondary: '#1e40af', accent: '#10b981', background: '#ffffff', text: '#1e293b' },
    { name: 'Esmeralda', primary: '#059669', secondary: '#047857', accent: '#f59e0b', background: '#ffffff', text: '#1e293b' },
    { name: 'Rosa', primary: '#ec4899', secondary: '#db2777', accent: '#8b5cf6', background: '#ffffff', text: '#1e293b' },
    { name: 'Oro', primary: '#92400e', secondary: '#78350f', accent: '#f59e0b', background: '#fffbeb', text: '#451a03' },
    { name: 'Oscuro', primary: '#3b82f6', secondary: '#1e40af', accent: '#06b6d4', background: '#0f172a', text: '#f1f5f9' },
    { name: 'Minimal', primary: '#111111', secondary: '#333333', accent: '#666666', background: '#ffffff', text: '#111111' }
  ]

  return (
    <div>
      <SectionLabel>🌈 Tema de Color</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '24px' }}>
        {presets.map((preset, i) => (
          <button key={i} onClick={() => updateTheme({ colors: preset })} style={{ padding: '12px 8px', background: preset.background, border: JSON.stringify(colors) === JSON.stringify(preset) ? '2px solid #3b82f6' : '2px solid #334155', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.15s' }}>
            <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', marginBottom: '6px' }}>
              {[preset.primary, preset.secondary, preset.accent].map((clr, ci) => <div key={ci} style={{ width: '14px', height: '14px', borderRadius: '50%', background: clr, boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />)}
            </div>
            <span style={{ fontSize: '10px', fontWeight: '600', color: preset.text }}>{preset.name}</span>
          </button>
        ))}
      </div>

      <SectionLabel>🎯 Colores Personalizados</SectionLabel>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
        {['primary', 'secondary', 'accent', 'background', 'text'].map(key => (
          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input type="color" value={colors[key] || '#2563eb'} onChange={(e) => updateTheme({ colors: { [key]: e.target.value } })} style={{ width: '32px', height: '32px', border: 'none', borderRadius: '8px', cursor: 'pointer', background: 'none' }} />
            <span style={{ fontSize: '11px', color: '#94a3b8', flex: 1, textTransform: 'capitalize' }}>{key}</span>
            <input type="text" value={colors[key] || ''} onChange={(e) => updateTheme({ colors: { [key]: e.target.value } })} style={{ width: '80px', padding: '6px 8px', background: '#0f172a', border: '1px solid #334155', borderRadius: '6px', fontSize: '11px', color: '#f1f5f9', fontFamily: 'monospace' }} />
          </div>
        ))}
      </div>

      <SectionLabel>🔤 Tipografía</SectionLabel>
      <select value={theme.fontFamily || 'Inter, sans-serif'} onChange={(e) => updateTheme({ fontFamily: e.target.value })} style={{ width: '100%', padding: '10px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px', color: '#f1f5f9', marginBottom: '16px' }}>
        {FONTS.map(f => <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>{f.name}</option>)}
      </select>

      <SectionLabel>🔲 Bordes</SectionLabel>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}>
        {[{ label: 'Redondo', value: '16px' }, { label: 'Suave', value: '8px' }, { label: 'Cuadrado', value: '0px' }, { label: 'Píldora', value: '24px' }].map(opt => (
          <button key={opt.value} onClick={() => updateTheme({ borderRadius: opt.value })} style={{ flex: 1, padding: '8px', background: theme.borderRadius === opt.value ? 'rgba(59,130,246,0.15)' : '#0f172a', border: theme.borderRadius === opt.value ? '2px solid #3b82f6' : '1px solid #334155', borderRadius: '8px', cursor: 'pointer', textAlign: 'center', color: '#f1f5f9', fontSize: '10px', transition: 'all 0.15s' }}>{opt.label}</button>
        ))}
      </div>

      <SectionLabel>🌑 Sombra</SectionLabel>
      <div style={{ marginBottom: '16px' }}>
        <input type="range" min="0" max="20" value={theme.shadowIntensity || 8} onChange={(e) => updateTheme({ shadowIntensity: parseInt(e.target.value) })} style={{ width: '100%' }} />
        <span style={{ fontSize: '10px', color: '#64748b' }}>Intensidad: {theme.shadowIntensity || 8}px</span>
      </div>
    </div>
  )
}

// ─── Content Panel ───
function ContentPanel({ section, updateSectionContent }) {
  const content = section.content || {}

  return (
    <div>
      <div style={{ marginBottom: '16px' }}>
        <span style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', fontWeight: '600' }}>Editando:</span>
        <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#f1f5f9', margin: '4px 0 0' }}>{section.type}</h4>
      </div>
      {Object.entries(content).map(([key, value]) => (
        <div key={key} style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '10px', color: '#94a3b8', display: 'block', marginBottom: '6px', textTransform: 'capitalize', fontWeight: '500' }}>{key.replace(/([A-Z])/g, ' $1')}</label>
          {key.toLowerCase().includes('description') ? (
            <textarea value={value || ''} onChange={(e) => updateSectionContent(section.id, key, e.target.value)} style={{ width: '100%', padding: '10px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px', color: '#f1f5f9', resize: 'vertical', minHeight: '80px' }} />
          ) : (
            <input type="text" value={value || ''} onChange={(e) => updateSectionContent(section.id, key, e.target.value)} style={{ width: '100%', padding: '10px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px', color: '#f1f5f9' }} />
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Style Panel ───
function StylePanel({ section, updateSectionStyles }) {
  const styles = section.styles || {}

  return (
    <div>
      <SectionLabel>📏 Espaciado</SectionLabel>
      <div style={{ marginBottom: '16px' }}>
        <input type="text" value={styles.padding || '80px 24px'} onChange={(e) => updateSectionStyles({ padding: e.target.value })} style={{ width: '100%', padding: '10px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px', color: '#f1f5f9' }} />
      </div>

      <SectionLabel>🎨 Fondo</SectionLabel>
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <input type="color" value={styles.bgColor || '#ffffff'} onChange={(e) => updateSectionStyles({ bgColor: e.target.value })} style={{ width: '36px', height: '36px', border: 'none', borderRadius: '8px', cursor: 'pointer' }} />
          <input type="text" value={styles.bgColor || ''} onChange={(e) => updateSectionStyles({ bgColor: e.target.value })} style={{ flex: 1, padding: '8px', background: '#0f172a', border: '1px solid #334155', borderRadius: '6px', fontSize: '11px', color: '#f1f5f9', fontFamily: 'monospace' }} />
        </div>
      </div>

      <SectionLabel>↔️ Alineación</SectionLabel>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}>
        {['left', 'center', 'right'].map(align => (
          <button key={align} onClick={() => updateSectionStyles({ textAlign: align })} style={{ flex: 1, padding: '8px', background: styles.textAlign === align ? 'rgba(59,130,246,0.15)' : '#0f172a', border: styles.textAlign === align ? '2px solid #3b82f6' : '1px solid #334155', borderRadius: '6px', color: '#f1f5f9', fontSize: '11px', cursor: 'pointer', textTransform: 'capitalize' }}>{align}</button>
        ))}
      </div>

      <SectionLabel>🎬 Animación</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '16px' }}>
        {[{ value: 'none', label: 'Sin animación' }, { value: 'fade', label: 'Fade' }, { value: 'fade-up', label: 'Fade Up' }, { value: 'fade-left', label: 'Fade Left' }, { value: 'zoom', label: 'Zoom' }, { value: 'bounce', label: 'Bounce' }].map(opt => (
          <button key={opt.value} onClick={() => updateSectionStyles({ animation: opt.value })} style={{ padding: '8px', background: styles.animation === opt.value ? 'rgba(59,130,246,0.15)' : '#0f172a', border: styles.animation === opt.value ? '1px solid #3b82f6' : '1px solid #334155', borderRadius: '6px', color: '#f1f5f9', fontSize: '11px', cursor: 'pointer' }}>{opt.label}</button>
        ))}
      </div>

      <SectionLabel>👁️ Visibilidad</SectionLabel>
      <button onClick={() => updateSectionStyles({ hidden: !styles.hidden })} style={{ width: '100%', padding: '10px', background: styles.hidden ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)', border: `1px solid ${styles.hidden ? '#ef4444' : '#10b981'}`, borderRadius: '8px', color: styles.hidden ? '#f87171' : '#34d399', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}>
        {styles.hidden ? '👁️ Mostrar Sección' : '🙈 Ocultar Sección'}
      </button>
    </div>
  )
}

// ─── Page Settings Panel ───
function PageSettingsPanel({ pageSettings, setPageSettings, exportDesign, importDesign }) {
  const update = (key, value) => setPageSettings(prev => ({ ...prev, [key]: value }))

  return (
    <div>
      <SectionLabel>🔍 SEO</SectionLabel>
      <div style={{ marginBottom: '16px' }}>
        <label style={labelStyle}>Título de la Página</label>
        <input type="text" value={pageSettings.title || ''} onChange={(e) => update('title', e.target.value)} style={inputStyle} />
      </div>
      <div style={{ marginBottom: '16px' }}>
        <label style={labelStyle}>Descripción</label>
        <textarea value={pageSettings.description || ''} onChange={(e) => update('description', e.target.value)} style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }} />
      </div>

      <SectionLabel>🌐 Dominio</SectionLabel>
      <div style={{ marginBottom: '16px' }}>
        <label style={labelStyle}>Dominio Personalizado</label>
        <input type="text" value={pageSettings.customDomain || ''} onChange={(e) => update('customDomain', e.target.value)} placeholder="miclinica.com" style={inputStyle} />
      </div>

      <SectionLabel>📊 Analytics</SectionLabel>
      <div style={{ marginBottom: '16px' }}>
        <label style={labelStyle}>Google Analytics ID</label>
        <input type="text" value={pageSettings.analyticsId || ''} onChange={(e) => update('analyticsId', e.target.value)} placeholder="G-XXXXXXXXXX" style={inputStyle} />
      </div>

      <SectionLabel>💾 Exportar / Importar</SectionLabel>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button onClick={exportDesign} style={{ flex: 1, padding: '10px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', fontSize: '11px', cursor: 'pointer' }}>📤 Exportar JSON</button>
        <label style={{ flex: 1, padding: '10px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', fontSize: '11px', cursor: 'pointer', textAlign: 'center', display: 'block' }}>
          📥 Importar JSON
          <input type="file" accept=".json" onChange={(e) => { const f = e.target.files[0]; if (f) importDesign(f); e.target.value = '' }} style={{ display: 'none' }} />
        </label>
      </div>
    </div>
  )
}

// ─── Component Picker Modal ───
function ComponentPicker({ onClose, onAdd, sections }) {
  const categories = ['Esencial', 'Contenido', 'Acción']

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }} onClick={onClose}>
      <div style={{ background: '#1e293b', borderRadius: '20px', padding: '32px', maxWidth: '700px', width: '90%', maxHeight: '80vh', overflow: 'auto', border: '1px solid #334155', boxShadow: '0 40px 80px rgba(0,0,0,0.5)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#f1f5f9', margin: 0 }}>📦 Agregar Bloque</h3>
          <button onClick={onClose} style={{ width: '32px', height: '32px', background: '#334155', border: 'none', borderRadius: '8px', color: '#f1f5f9', fontSize: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
        </div>
        {categories.map(cat => (
          <div key={cat} style={{ marginBottom: '24px' }}>
            <h4 style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '12px', textTransform: 'uppercase' }}>{cat}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
              {COMPONENTS.filter(c => c.category === cat).map(comp => {
                const isActive = sections.some(s => s.type === comp.type)
                return (
                  <button key={comp.type} onClick={() => onAdd(comp.type)} disabled={isActive} style={{ padding: '20px 16px', background: isActive ? 'rgba(16,185,129,0.1)' : '#0f172a', border: isActive ? '2px solid #10b981' : '2px solid #334155', borderRadius: '12px', cursor: isActive ? 'default' : 'pointer', textAlign: 'center', transition: 'all 0.2s', opacity: isActive ? 0.6 : 1 }}
                    onMouseEnter={e => { if (!isActive) { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.background = 'rgba(59,130,246,0.1)' } }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = isActive ? '#10b981' : '#334155'; e.currentTarget.style.background = isActive ? 'rgba(16,185,129,0.1)' : '#0f172a' }}>
                    <div style={{ fontSize: '36px', marginBottom: '8px' }}>{comp.icon}</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#f1f5f9' }}>{comp.name}</div>
                    {isActive && <div style={{ fontSize: '10px', color: '#10b981', marginTop: '4px' }}>✅ Agregado</div>}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Templates View ───
function TemplatesView({ templates, onSelect, onClose }) {
  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 64px)', marginTop: '56px', background: '#0f172a' }}>
      <div style={{ flex: 1, overflow: 'auto', padding: '40px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <div>
              <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#f1f5f9', margin: 0 }}>🎨 Elige una Plantilla</h2>
              <p style={{ color: '#94a3b8', marginTop: '8px' }}>Selecciona una plantilla profesional y personalízala a tu gusto</p>
            </div>
            <button onClick={onClose} style={{ padding: '10px 20px', background: '#334155', color: '#f1f5f9', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontWeight: '600' }}>← Volver al Editor</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
            {Object.entries(templates).map(([key, template]) => (
              <div key={key} style={{ background: '#1e293b', borderRadius: '16px', border: '1px solid #334155', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.2s' }}
                onClick={() => onSelect(template)}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 40px rgba(59,130,246,0.2)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#334155'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}>
                <div style={{ height: '200px', background: `linear-gradient(135deg, ${template.theme.colors.primary}, ${template.theme.colors.secondary})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '64px' }}>
                  {template.name.split(' ')[0]}
                </div>
                <div style={{ padding: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#f1f5f9', margin: '0 0 8px' }}>{template.name}</h3>
                  <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>{template.description}</p>
                  <div style={{ marginTop: '12px', display: 'flex', gap: '4px' }}>
                    {template.sections.slice(0, 5).map((s, i) => <span key={i} style={{ padding: '4px 8px', background: '#0f172a', borderRadius: '4px', fontSize: '10px', color: '#64748b' }}>{s.type}</span>)}
                    {template.sections.length > 5 && <span style={{ padding: '4px 8px', background: '#0f172a', borderRadius: '4px', fontSize: '10px', color: '#64748b' }}>+{template.sections.length - 5}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Preview ───
function Preview({ sections, theme, onClose }) {
  const c = theme.colors || {}
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#0f172a', zIndex: 10000, overflow: 'auto' }}>
      <div style={{ position: 'sticky', top: 0, zIndex: 10, background: 'rgba(30,41,59,0.95)', backdropFilter: 'blur(10px)', padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155' }}>
        <span style={{ color: '#f1f5f9', fontWeight: '600' }}>👁️ Vista Previa del Sitio</span>
        <button onClick={onClose} style={{ padding: '8px 20px', background: '#334155', color: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>✕ Cerrar</button>
      </div>
      <div style={{ background: c.background || '#ffffff', fontFamily: theme.fontFamily || 'Inter, sans-serif', minHeight: '100vh' }}>
        {sections.filter(s => !s.styles?.hidden).map(section => (
          <CanvasSection key={section.id} section={section} theme={theme} colors={c} selectedId={null} editingId={null} setEditingId={() => {}} editingKey={null} setEditingKey={() => {}} editingValue="" setEditingValue={() => {}} updateSectionContent={() => {}} />
        ))}
      </div>
    </div>
  )
}

// ─── Canvas Section Renderer ───
function CanvasSection({ section, theme, colors, selectedId, editingId, setEditingId, editingKey, setEditingKey, editingValue, setEditingValue, updateSectionContent, clinic }) {
  const c = colors
  const styles = section.styles || {}
  const content = section.content || {}
  const borderRadius = theme.borderRadius || '12px'
  const shadow = `0 ${theme.shadowIntensity || 8}px ${(theme.shadowIntensity || 8) * 4}px rgba(0,0,0,0.1)`
  const padding = styles.padding || '80px 24px'
  const bgColor = styles.bgColor !== 'transparent' ? styles.bgColor : 'transparent'
  const textAlign = styles.textAlign || 'center'
  const fontFamily = theme.fontFamily || 'Inter, sans-serif'

  if (styles.hidden) return null

  const SectionWrapper = ({ children }) => (
    <section className={styles.animation && styles.animation !== 'none' ? 'section-animate' : ''} data-anim={styles.animation || 'none'} style={{ padding, background: bgColor, textAlign, fontFamily }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {children}
      </div>
    </section>
  )

  const renderHero = () => (
    <SectionWrapper>
      <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, borderRadius, padding: '80px 40px', color: 'white', margin: '0 -24px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'inline-block', padding: '8px 20px', background: 'rgba(255,255,255,0.15)', borderRadius: '20px', fontSize: '14px', marginBottom: '24px', backdropFilter: 'blur(10px)' }}>✨ Excelencia en cuidado dental</div>
          <h1 style={{ fontSize: 'clamp(36px, 6vw, 64px)', fontWeight: '900', marginBottom: '24px', lineHeight: '1.1' }}>{content.title}</h1>
          <p style={{ fontSize: 'clamp(16px, 2vw, 20px)', opacity: 0.9, maxWidth: '600px', margin: '0 auto 40px', lineHeight: '1.6' }}>{content.subtitle}</p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button style={{ padding: '16px 40px', background: 'white', color: c.primary, border: 'none', borderRadius, fontSize: '16px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>{content.buttonText || 'Agendar'}</button>
            {content.secondaryButtonText && <button style={{ padding: '16px 40px', background: 'transparent', color: 'white', border: '2px solid rgba(255,255,255,0.5)', borderRadius, fontSize: '16px', fontWeight: '600', cursor: 'pointer' }}>{content.secondaryButtonText}</button>}
          </div>
        </div>
      </div>
    </SectionWrapper>
  )

  const renderServices = () => (
    <SectionWrapper>
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <span style={{ color: c.primary, fontWeight: '600', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '2px' }}>Lo que ofrecemos</span>
        <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: '800', margin: '8px 0 16px', color: c.text }}>{content.title}</h2>
        <p style={{ color: '#64748b', fontSize: '16px', maxWidth: '600px', margin: '0 auto' }}>{content.subtitle}</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {[{ icon: '✨', name: 'Limpieza Dental', desc: 'Limpieza profesional y prevención' }, { icon: '😁', name: 'Ortodoncia', desc: 'Brackets y alineadores invisibles' }, { icon: '🦷', name: 'Blanqueamiento', desc: 'Dientes más blancos en una sesión' }, { icon: '🔧', name: 'Implantes', desc: 'Soluciones permanentes' }, { icon: '👶', name: 'Pediatría', desc: 'Cuidado dental infantil' }, { icon: '🏥', name: 'Cirugía', desc: 'Procedimientos especializados' }].map((s, i) => (
          <div key={i} style={{ background: 'white', borderRadius, padding: '32px', boxShadow: shadow, border: `1px solid ${c.surface || '#f1f5f9'}` }}>
            <div style={{ width: '56px', height: '56px', background: `${c.primary}10`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', marginBottom: '16px' }}>{s.icon}</div>
            <h3 style={{ fontSize: '20px', fontWeight: '700', margin: '0 0 8px', color: c.text }}>{s.name}</h3>
            <p style={{ color: '#64748b', fontSize: '14px', margin: 0, lineHeight: '1.6' }}>{s.desc}</p>
          </div>
        ))}
      </div>
    </SectionWrapper>
  )

  const renderAbout = () => (
    <SectionWrapper>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center' }}>
        <div>
          <span style={{ color: c.primary, fontWeight: '600', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '2px' }}>Sobre nosotros</span>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: '800', margin: '8px 0 16px', color: c.text }}>{content.title}</h2>
          <p style={{ color: '#64748b', fontSize: '16px', lineHeight: '1.8', marginBottom: '32px' }}>{content.description}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {[{ icon: '🏥', title: 'Instalaciones modernas' }, { icon: '👨‍⚕️', title: 'Profesionales expertos' }, { icon: '😊', title: 'Atención personalizada' }, { icon: '💎', title: 'Resultados garantizados' }].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '12px', padding: '16px', background: c.background === '#0f172a' ? '#1e293b' : 'white', borderRadius: '12px' }}>
                <span style={{ fontSize: '24px' }}>{item.icon}</span>
                <div><h4 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px', color: c.text }}>{item.title}</h4></div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ borderRadius: '20px', overflow: 'hidden', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '120px' }}>🦷</div>
      </div>
    </SectionWrapper>
  )

  const renderTestimonials = () => (
    <SectionWrapper>
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <span style={{ color: c.primary, fontWeight: '600', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '2px' }}>Testimonios</span>
        <h2 style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: '800', margin: '8px 0 16px', color: c.text }}>{content.title}</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {[{ name: 'María García', text: 'Excelente atención, muy profesionales. Mi familia y yo estamos muy contentos.', rating: 5 }, { name: 'Carlos López', text: 'El mejor tratamiento que he recibido. El equipo es muy amable y profesional.', rating: 5 }, { name: 'Ana Martínez', text: 'El ambiente es muy acogedor y los resultados increíbles. 100% recomendado.', rating: 5 }].map((t, i) => (
          <div key={i} style={{ background: 'white', borderRadius, padding: '32px', boxShadow: shadow, border: `1px solid ${c.surface || '#f1f5f9'}` }}>
            <div style={{ fontSize: '20px', marginBottom: '12px' }}>{'⭐'.repeat(t.rating)}</div>
            <p style={{ color: '#64748b', fontSize: '14px', lineHeight: '1.6', marginBottom: '16px', fontStyle: 'italic' }}>"{t.text}"</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', background: c.primary, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700' }}>{t.name[0]}</div>
              <span style={{ fontWeight: '600', fontSize: '14px', color: c.text }}>{t.name}</span>
            </div>
          </div>
        ))}
      </div>
    </SectionWrapper>
  )

  const renderContact = () => (
    <SectionWrapper>
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <h2 style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: '800', margin: 0, color: c.text }}>{content.title}</h2>
        <p style={{ color: '#64748b', fontSize: '16px', marginTop: '8px' }}>{content.subtitle}</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px' }}>
        <div style={{ background: c.background === '#0f172a' ? '#1e293b' : 'white', padding: '32px', borderRadius, boxShadow: shadow }}>
          <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px', color: c.text }}>Información</h3>
          {[{ icon: '📍', label: 'Dirección', value: content.address || 'Calle 100 #15-20, Bogotá' }, { icon: '📞', label: 'Teléfono', value: content.phone || '+57 300 123 4567' }, { icon: '🕒', label: 'Horario', value: content.schedule || 'L-V: 8AM-6PM' }].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '20px' }}>
              <span style={{ fontSize: '20px' }}>{item.icon}</span>
              <div><h4 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px', color: c.text }}>{item.label}</h4><p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>{item.value}</p></div>
            </div>
          ))}
        </div>
        <div style={{ background: c.background === '#0f172a' ? '#1e293b' : 'white', padding: '32px', borderRadius, boxShadow: shadow }}>
          <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px', color: c.text }}>Enviar mensaje</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input placeholder="Nombre" style={{ padding: '12px', border: `1px solid ${c.surface || '#e2e8f0'}`, borderRadius: '8px', fontSize: '14px', background: c.background === '#0f172a' ? '#0f172a' : 'white', color: c.text }} />
            <input placeholder="Email" style={{ padding: '12px', border: `1px solid ${c.surface || '#e2e8f0'}`, borderRadius: '8px', fontSize: '14px', background: c.background === '#0f172a' ? '#0f172a' : 'white', color: c.text }} />
            <textarea placeholder="Mensaje" rows={3} style={{ padding: '12px', border: `1px solid ${c.surface || '#e2e8f0'}`, borderRadius: '8px', fontSize: '14px', resize: 'vertical', background: c.background === '#0f172a' ? '#0f172a' : 'white', color: c.text }} />
            <button style={{ padding: '12px', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>Enviar</button>
          </div>
        </div>
      </div>
    </SectionWrapper>
  )

  const renderStats = () => (
    <section style={{ padding: '60px 24px', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, color: 'white' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px', textAlign: 'center' }}>
        {[{ num: '+15', label: 'Años experiencia' }, { num: '+5000', label: 'Pacientes felices' }, { num: '+20', label: 'Tratamientos' }, { num: '98%', label: 'Satisfacción' }].map((s, i) => (
          <div key={i} style={{ background: 'rgba(255,255,255,0.1)', borderRadius, padding: '24px', backdropFilter: 'blur(10px)' }}>
            <div style={{ fontSize: '36px', fontWeight: '800', marginBottom: '8px' }}>{s.num}</div>
            <div style={{ fontSize: '14px', opacity: 0.8 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )

  const renderTeam = () => (
    <SectionWrapper>
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <h2 style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: '800', margin: 0, color: c.text }}>{content.title}</h2>
        <p style={{ color: '#64748b', fontSize: '16px', marginTop: '8px' }}>{content.subtitle}</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} style={{ background: 'white', borderRadius, padding: '32px', textAlign: 'center', boxShadow: shadow }}>
            <div style={{ width: '80px', height: '80px', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, borderRadius: '50%', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '32px' }}>👨‍⚕️</div>
            <h4 style={{ fontSize: '18px', fontWeight: '700', margin: '0 0 4px', color: c.text }}>Dr. Especialista</h4>
            <p style={{ color: c.primary, fontSize: '13px', fontWeight: '500', margin: '0 0 8px' }}>Especialidad</p>
          </div>
        ))}
      </div>
    </SectionWrapper>
  )

  const renderFaq = () => (
    <SectionWrapper>
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <h2 style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: '800', margin: 0, color: c.text }}>{content.title}</h2>
        <p style={{ color: '#64748b', fontSize: '16px', marginTop: '8px' }}>{content.subtitle}</p>
      </div>
      <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {['¿Aceptan seguros médicos?', '¿Cuánto dura un tratamiento de ortodoncia?', '¿El blanqueamiento es seguro?', '¿Ofrecen planes de pago?'].map((q, i) => (
          <div key={i} style={{ background: 'white', borderRadius, padding: '20px', boxShadow: shadow, border: `1px solid ${c.surface || '#f1f5f9'}` }}>
            <h4 style={{ fontSize: '16px', fontWeight: '600', margin: '0 0 8px', color: c.text }}>{q}</h4>
            <p style={{ color: '#64748b', fontSize: '14px', margin: 0, lineHeight: '1.6' }}>Respuesta detallada a tu pregunta.</p>
          </div>
        ))}
      </div>
    </SectionWrapper>
  )

  const renderCta = () => (
    <SectionWrapper>
      <div style={{ padding: '80px 40px', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, borderRadius, color: 'white', textAlign: 'center' }}>
        <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: '800', marginBottom: '16px' }}>{content.title}</h2>
        <p style={{ fontSize: '16px', opacity: 0.9, marginBottom: '32px' }}>{content.subtitle}</p>
        <button style={{ padding: '16px 40px', background: 'white', color: c.primary, border: 'none', borderRadius, fontSize: '16px', fontWeight: '700', cursor: 'pointer' }}>{content.buttonText || 'Reservar'}</button>
      </div>
    </SectionWrapper>
  )

  const renderGallery = () => (
    <SectionWrapper>
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <h2 style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: '800', margin: 0, color: c.text }}>{content.title}</h2>
        <p style={{ color: '#64748b', fontSize: '16px', marginTop: '8px' }}>{content.subtitle}</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} style={{ height: '200px', background: c.surface || '#f1f5f9', borderRadius, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px', color: '#94a3b8', border: '2px dashed #e2e8f0' }}>🖼️</div>
        ))}
      </div>
    </SectionWrapper>
  )

  const renderFooter = () => (
    <section style={{ padding: '60px 24px 32px', background: c.background === '#0f172a' ? '#0f172a' : '#1e293b', color: 'white' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px', marginBottom: '40px' }}>
          <div><h4 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>🦷 {content.companyName || 'DentalCare'}</h4><p style={{ fontSize: '14px', color: '#94a3b8' }}>Cuidamos tu sonrisa desde 2010</p></div>
          <div><h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>Enlaces</h4>{['Servicios', 'Nosotros', 'Contacto'].map((l, i) => <p key={i} style={{ fontSize: '14px', color: '#94a3b8', cursor: 'pointer', marginBottom: '8px' }}>{l}</p>)}</div>
          <div><h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>Contacto</h4><p style={{ fontSize: '14px', color: '#94a3b8' }}>{content.phone || '+57 300 123 4567'}</p><p style={{ fontSize: '14px', color: '#94a3b8' }}>{content.email || 'info@dentalcare.com'}</p></div>
        </div>
        <div style={{ paddingTop: '24px', borderTop: '1px solid #334155', textAlign: 'center', fontSize: '12px', color: '#64748b' }}>{content.copyright || '© 2026 DentalCare'}</div>
      </div>
    </section>
  )

  const renderNavbar = () => (
    <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', borderBottom: `1px solid ${c.surface || '#f1f5f9'}`, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '20px', fontWeight: '700', color: c.primary }}>{content.logoText || 'DentalCare'}</span>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {(content.links || 'Servicios,Nosotros,Contacto').split(',').map((item, i) => <span key={i} style={{ padding: '8px 16px', fontSize: '14px', color: '#64748b', cursor: 'pointer', borderRadius: '6px', fontWeight: '500' }}>{item}</span>)}
          <button style={{ padding: '8px 20px', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>{content.buttonText || 'Agendar'}</button>
        </div>
      </div>
    </nav>
  )

  const renderers = {
    hero: renderHero, navbar: renderNavbar, stats: renderStats, services: renderServices,
    about: renderAbout, testimonials: renderTestimonials, team: renderTeam, gallery: renderGallery,
    faq: renderFaq, contact: renderContact, cta: renderCta, footer: renderFooter
  }

  return (
    <div>
      {renderers[section.type] ? renderers[section.type]() : (
        <SectionWrapper><h2>{content.title || section.type}</h2></SectionWrapper>
      )}
    </div>
  )
}

// ─── Helpers ───
function SectionLabel({ children }) {
  return <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#f1f5f9', marginBottom: '12px', marginTop: '24px' }}>{children}</h4>
}

function toolbarBtn(disabled) {
  return { padding: '8px 12px', background: 'transparent', border: 'none', borderRadius: '6px', fontSize: '12px', color: disabled ? '#475569' : '#f1f5f9', cursor: disabled ? 'not-allowed' : 'pointer' }
}

function EmptyState({ text }) {
  return <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b', fontSize: '13px' }}>{text}</div>
}

const inputStyle = { width: '100%', padding: '10px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px', color: '#f1f5f9' }
const labelStyle = { fontSize: '10px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: '500' }
