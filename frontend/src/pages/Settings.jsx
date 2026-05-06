import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClinic } from '../contexts/ClinicContext'
import { sync } from '../utils/realtimeSync'

const COLOR_PRESETS = [
  { name: 'Azul', primary: '#2563eb', secondary: '#1e40af', accent: '#10b981', bg: '#ffffff', surface: '#f8fafc', text: '#1e293b' },
  { name: 'Verde', primary: '#059669', secondary: '#047857', accent: '#f59e0b', bg: '#ffffff', surface: '#ecfdf5', text: '#1e293b' },
  { name: 'Rosa', primary: '#ec4899', secondary: '#db2777', accent: '#8b5cf6', bg: '#ffffff', surface: '#fdf2f8', text: '#1e293b' },
  { name: 'Elegante', primary: '#1e293b', secondary: '#0f172a', accent: '#fbbf24', bg: '#ffffff', surface: '#f8fafc', text: '#1e293b' },
  { name: 'Púrpura', primary: '#7c3aed', secondary: '#6d28d9', accent: '#06b6d4', bg: '#ffffff', surface: '#f5f3ff', text: '#1e293b' },
  { name: 'Coral', primary: '#f43f5e', secondary: '#e11d48', accent: '#14b8a6', bg: '#ffffff', surface: '#fff1f2', text: '#1e293b' },
  { name: 'Oro', primary: '#92400e', secondary: '#78350f', accent: '#f59e0b', bg: '#fffbeb', surface: '#fef3c7', text: '#451a03' },
  { name: 'Océano', primary: '#0284c7', secondary: '#0369a1', accent: '#06b6d4', bg: '#ffffff', surface: '#f0f9ff', text: '#0c4a6e' }
]

const FONTS = [
  { name: 'Inter', value: 'Inter, sans-serif' },
  { name: 'Poppins', value: 'Poppins, sans-serif' },
  { name: 'Roboto', value: 'Roboto, sans-serif' },
  { name: 'Montserrat', value: 'Montserrat, sans-serif' }
]

export default function Settings() {
  const navigate = useNavigate()
  const { clinic, setCurrentClinic } = useClinic()
  const [activeTab, setActiveTab] = useState('branding')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [logoPreview, setLogoPreview] = useState(null)
  const [heroPreview, setHeroPreview] = useState(null)
  const [faviconPreview, setFaviconPreview] = useState(null)
  const [formData, setFormData] = useState(null)

  useEffect(() => {
    if (clinic) {
      setFormData({
        name: clinic.name || '',
        logo: clinic.logo || null,
        heroImage: clinic.heroImage || null,
        favicon: clinic.favicon || null,
        colors: clinic.colors || COLOR_PRESETS[0],
        fontFamily: clinic.fontFamily || 'Inter, sans-serif',
        heroTitle: clinic.hero?.title || '',
        heroSubtitle: clinic.hero?.subtitle || '',
        about: clinic.about || '',
        welcomeMessage: clinic.welcomeMessage || '',
        footerText: clinic.footerText || '',
        socialMedia: clinic.socialMedia || { whatsapp: '', instagram: '', facebook: '', tiktok: '' },
        contact: clinic.contact || { address: '', phone: '', schedule: '' },
        services: clinic.services || [],
        testimonials: clinic.testimonials || [],
        heroStyle: clinic.heroStyle || 'gradient',
        borderRadius: clinic.borderRadius || '16px',
        sections: clinic.sections || {
          showHero: true, showServices: true, showAbout: true,
          showTestimonials: true, showContact: true, showBooking: true
        },
        sectionOrder: clinic.sectionOrder || ['hero', 'services', 'about', 'testimonials', 'contact', 'booking']
      })
      setLogoPreview(clinic.logo)
      setHeroPreview(clinic.heroImage)
      setFaviconPreview(clinic.favicon)
      if (clinic.favicon) {
        const link = document.querySelector("link[rel~='icon']") || document.createElement('link')
        link.rel = 'icon'
        link.href = clinic.favicon
        document.head.appendChild(link)
      }
    }
  }, [clinic])

  if (!clinic || !formData) return <div style={{ padding: '32px', textAlign: 'center' }}>Cargando...</div>

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSocialChange = (e) => {
    setFormData({ ...formData, socialMedia: { ...formData.socialMedia, [e.target.name]: e.target.value } })
  }

  const handleContactChange = (e) => {
    setFormData({ ...formData, contact: { ...formData.contact, [e.target.name]: e.target.value } })
  }

  const selectPreset = (preset) => {
    setFormData({ ...formData, colors: preset })
  }

  const handleImageUpload = async (e, type) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      alert('La imagen no debe superar 5MB')
      return
    }

    try {
      const maxWidth = type === 'favicon' ? 64 : type === 'logo' ? 300 : 1200
      const base64 = await sync.uploadImage(file, maxWidth)
      if (type === 'logo') {
        setLogoPreview(base64)
        setFormData({ ...formData, logo: base64 })
      } else if (type === 'favicon') {
        setFaviconPreview(base64)
        setFormData({ ...formData, favicon: base64 })
        const link = document.querySelector("link[rel~='icon']") || document.createElement('link')
        link.rel = 'icon'
        link.href = base64
        document.head.appendChild(link)
      } else {
        setHeroPreview(base64)
        setFormData({ ...formData, heroImage: base64 })
      }
    } catch (err) {
      alert(err.message)
    }
  }

  const handleSave = async () => {
    if (!clinic?.id) return
    setSaving(true)
    setError('')

    const updates = {
      name: formData.name,
      logo: formData.logo,
      heroImage: formData.heroImage,
      favicon: formData.favicon,
      colors: formData.colors,
      fontFamily: formData.fontFamily,
      hero: { title: formData.heroTitle, subtitle: formData.heroSubtitle },
      about: formData.about,
      welcomeMessage: formData.welcomeMessage,
      footerText: formData.footerText,
      socialMedia: formData.socialMedia,
      contact: formData.contact,
      services: formData.services,
      testimonials: formData.testimonials,
      heroStyle: formData.heroStyle,
      borderRadius: formData.borderRadius,
      sections: formData.sections
    }

    const result = sync.updateClinic(clinic.id, updates)
    if (!result) {
      setError('Error al guardar. La imagen puede ser muy grande.')
      setSaving(false)
      return
    }

    setCurrentClinic(result)

    const root = document.documentElement
    root.style.setProperty('--primary-color', formData.colors.primary)
    root.style.setProperty('--secondary-color', formData.colors.secondary)
    root.style.setProperty('--accent-color', formData.colors.accent)
    root.style.setProperty('--background-color', formData.colors.bg)
    root.style.setProperty('--surface-color', formData.colors.surface)
    root.style.setProperty('--text-color', formData.colors.text)
    if (formData.fontFamily) {
      root.style.setProperty('--font-family', formData.fontFamily)
      document.body.style.fontFamily = formData.fontFamily
    }

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const c = formData.colors || COLOR_PRESETS[0]

  const tabs = [
    { id: 'branding', label: '🎨 Branding' },
    { id: 'colors', label: '🌈 Colores' },
    { id: 'design', label: '✨ Diseño' },
    { id: 'social', label: '📱 Redes' },
    { id: 'content', label: '📝 Contenido' },
    { id: 'services', label: '🦷 Servicios' }
  ]

  return (
    <div>
      <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', margin: 0 }}>⚙️ Configuración</h1>
          <p style={{ color: '#64748b', marginTop: '4px' }}>Personaliza tu clínica y website</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => navigate('/admin/editor')} style={{ padding: '12px 24px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>🎨 Editor Visual</button>
          <button onClick={handleSave} disabled={saving} style={{ padding: '12px 24px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: saving ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {saving ? '⏳ Guardando...' : '💾 Guardar'}
          </button>
        </div>
      </div>

      {error && <div style={{ padding: '12px', background: '#fee2e2', color: '#991b1b', borderRadius: '8px', marginBottom: '24px', fontSize: '14px' }}>{error}</div>}

      {saved && (
        <div style={{ padding: '12px 16px', background: '#d1fae5', color: '#065f46', borderRadius: '8px', marginBottom: '24px', fontWeight: '500' }}>
          ✅ Cambios guardados y aplicados al website en tiempo real
        </div>
      )}

      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: '#f1f5f9', padding: '4px', borderRadius: '12px', width: 'fit-content', flexWrap: 'wrap' }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ padding: '10px 20px', background: activeTab === tab.id ? 'white' : 'transparent', color: activeTab === tab.id ? '#0f172a' : '#64748b', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: activeTab === tab.id ? '600' : '500', cursor: 'pointer', boxShadow: activeTab === tab.id ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'branding' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>📷 Logo</h2>
            <div style={{ width: '120px', height: '120px', border: '2px dashed #e2e8f0', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: '#f9fafb', cursor: 'pointer', marginBottom: '12px' }} onClick={() => document.getElementById('settings-logo-input').click()}>
              {logoPreview ? <img src={logoPreview} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: '48px' }}>🦷</span>}
              <input id="settings-logo-input" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => handleImageUpload(e, 'logo')} style={{ display: 'none' }} />
            </div>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>PNG, JPG, WebP (máx 5MB)</p>
          </div>

          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>🌐 Favicon</h2>
            <div style={{ width: '64px', height: '64px', border: '2px dashed #e2e8f0', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: '#f9fafb', cursor: 'pointer', marginBottom: '12px' }} onClick={() => document.getElementById('settings-favicon-input').click()}>
              {faviconPreview ? <img src={faviconPreview} alt="Favicon" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: '28px' }}>⭐</span>}
              <input id="settings-favicon-input" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => handleImageUpload(e, 'favicon')} style={{ display: 'none' }} />
            </div>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>Icono del navegador (máx 5MB)</p>
          </div>

          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>🖼️ Imagen de Portada</h2>
            <div style={{ width: '100%', height: '120px', border: '2px dashed #e2e8f0', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: '#f9fafb', cursor: 'pointer', marginBottom: '12px' }} onClick={() => document.getElementById('settings-hero-input').click()}>
              {heroPreview ? <img src={heroPreview} alt="Hero" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: '48px' }}>🏔️</span>}
              <input id="settings-hero-input" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => handleImageUpload(e, 'hero')} style={{ display: 'none' }} />
            </div>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>Imagen principal del website</p>
          </div>

          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', gridColumn: '1 / -1' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>🔤 Tipografía</h2>
            <select value={formData.fontFamily || 'Inter, sans-serif'} onChange={(e) => setFormData({ ...formData, fontFamily: e.target.value })} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}>
              {FONTS.map((font) => <option key={font.value} value={font.value}>{font.name}</option>)}
            </select>
          </div>

          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', gridColumn: '1 / -1' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>🌐 Tu Website Público</h2>
            <div style={{ padding: '12px 16px', background: '#f1f5f9', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <a href={`/w/${clinic?.subdomain}`} target="_blank" style={{ color: 'var(--primary-color)', fontWeight: '600', textDecoration: 'none' }}>
                /w/{clinic?.subdomain}
              </a>
              <button onClick={() => window.open(`/w/${clinic?.subdomain}`, '_blank')} style={{ padding: '6px 12px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Abrir</button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'colors' && (
        <div>
          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>🎨 Estilos Predefinidos</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
              {COLOR_PRESETS.map((preset, idx) => (
                <button key={idx} onClick={() => selectPreset(preset)} style={{ padding: '16px', border: formData.colors.primary === preset.primary ? `3px solid ${preset.primary}` : '1px solid #e2e8f0', borderRadius: '12px', cursor: 'pointer', background: formData.colors.primary === preset.primary ? `${preset.primary}08` : 'white', textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginBottom: '8px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: preset.primary }} />
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: preset.secondary }} />
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: preset.accent }} />
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: '500' }}>{preset.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>🎯 Colores Personalizados</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              {[
                { key: 'primary', label: 'Principal' },
                { key: 'secondary', label: 'Secundario' },
                { key: 'accent', label: 'Acento' },
                { key: 'bg', label: 'Fondo' },
                { key: 'surface', label: 'Superficie' },
                { key: 'text', label: 'Texto' }
              ].map(({ key, label }) => (
                <div key={key}>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: '#374151' }}>{label}</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input type="color" value={formData.colors[key]} onChange={(e) => setFormData({ ...formData, colors: { ...formData.colors, [key]: e.target.value } })} style={{ width: '44px', height: '44px', border: 'none', borderRadius: '8px', cursor: 'pointer', padding: 0 }} />
                    <input type="text" value={formData.colors[key]} onChange={(e) => setFormData({ ...formData, colors: { ...formData.colors, [key]: e.target.value } })} style={{ flex: 1, padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontFamily: 'monospace' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'design' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>🏠 Estilo del Hero</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {[
                { id: 'gradient', label: '🌈 Gradiente', desc: 'Fondo con gradiente' },
                { id: 'image', label: '🖼️ Imagen', desc: 'Imagen de portada' },
                { id: 'solid', label: '🎨 Color sólido', desc: 'Un solo color' },
                { id: 'pattern', label: '✨ Patrón', desc: 'Patrón geométrico' }
              ].map((style) => (
                <button key={style.id} onClick={() => setFormData({ ...formData, heroStyle: style.id })} style={{ padding: '16px', border: (formData.heroStyle || 'gradient') === style.id ? `2px solid var(--primary-color)` : '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', background: (formData.heroStyle || 'gradient') === style.id ? `${c.primary}08` : 'white', textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', marginBottom: '4px' }}>{style.label.split(' ')[0]}</div>
                  <div style={{ fontSize: '13px', fontWeight: '600' }}>{style.label.split(' ')[1]}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>{style.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>📐 Forma de las Cards</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              {[
                { id: 'rounded', label: 'Redondeado', value: '16px' },
                { id: 'square', label: 'Cuadrado', value: '4px' },
                { id: 'pill', label: 'Píldora', value: '24px' }
              ].map((shape) => (
                <button key={shape.id} onClick={() => setFormData({ ...formData, borderRadius: shape.value })} style={{ padding: '16px', border: (formData.borderRadius || '16px') === shape.value ? `2px solid var(--primary-color)` : '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', background: (formData.borderRadius || '16px') === shape.value ? `${c.primary}08` : 'white', textAlign: 'center' }}>
                  <div style={{ width: '40px', height: '40px', background: c.primary, borderRadius: shape.value, margin: '0 auto 8px' }} />
                  <div style={{ fontSize: '13px', fontWeight: '600' }}>{shape.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', gridColumn: '1 / -1' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>👁️ Secciones del Website</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
              {Object.entries(formData.sections || {}).map(([key, value]) => {
                const labels = { showHero: '🏠 Hero', showServices: '🦷 Servicios', showAbout: '📖 Nosotros', showTestimonials: '⭐ Testimonios', showContact: '📞 Contacto', showBooking: '📅 Reservas' }
                return (
                  <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', background: '#f8fafc', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' }}>
                    <input type="checkbox" checked={value} onChange={(e) => setFormData({ ...formData, sections: { ...formData.sections, [key]: e.target.checked } })} style={{ accentColor: c.primary }} />
                    {labels[key] || key}
                  </label>
                )
              })}
            </div>
          </div>

          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', gridColumn: '1 / -1' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>🔃 Orden de las Secciones (Arrastra para reordenar)</h2>
            <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '16px' }}>Organiza el orden en que aparecen las secciones en tu website público</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {(formData.sectionOrder || []).map((section, index) => {
                const labels = { hero: '🏠 Hero', services: '🦷 Servicios', about: '📖 Nosotros', testimonials: '⭐ Testimonios', contact: '📞 Contacto', booking: '📅 Reservas' }
                return (
                  <div
                    key={section}
                    draggable
                    onDragStart={(e) => { e.dataTransfer.setData('text/plain', index); e.currentTarget.style.opacity = '0.5' }}
                    onDragEnd={(e) => e.currentTarget.style.opacity = '1'}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      const fromIndex = parseInt(e.dataTransfer.getData('text/plain'))
                      const toIndex = index
                      if (fromIndex === toIndex) return
                      const newOrder = [...(formData.sectionOrder || [])]
                      const [moved] = newOrder.splice(fromIndex, 1)
                      newOrder.splice(toIndex, 0, moved)
                      setFormData({ ...formData, sectionOrder: newOrder })
                    }}
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', cursor: 'grab', border: '1px solid #e2e8f0', fontSize: '14px', fontWeight: '500' }}
                  >
                    <span style={{ fontSize: '18px', opacity: '0.5' }}>☰</span>
                    <span style={{ marginRight: 'auto' }}>{labels[section] || section}</span>
                    <span style={{ fontSize: '12px', background: 'white', padding: '2px 8px', borderRadius: '99px', color: '#64748b' }}>{index + 1}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', gridColumn: '1 / -1' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>💬 Testimonios</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {(formData.testimonials || []).map((t, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 60px 40px', gap: '8px', alignItems: 'center', padding: '8px', background: '#f8fafc', borderRadius: '8px' }}>
                  <input type="text" placeholder="Nombre" value={t.name} onChange={(e) => { const u = [...(formData.testimonials || [])]; u[i].name = e.target.value; setFormData({ ...formData, testimonials: u }) }} style={inputStyle} />
                  <input type="text" placeholder="Texto" value={t.text} onChange={(e) => { const u = [...(formData.testimonials || [])]; u[i].text = e.target.value; setFormData({ ...formData, testimonials: u }) }} style={inputStyle} />
                  <input type="number" min="1" max="5" value={t.rating} onChange={(e) => { const u = [...(formData.testimonials || [])]; u[i].rating = parseInt(e.target.value); setFormData({ ...formData, testimonials: u }) }} style={{ ...inputStyle, textAlign: 'center' }} />
                  <button onClick={() => setFormData({ ...formData, testimonials: (formData.testimonials || []).filter((_, idx) => idx !== i) })} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '18px', cursor: 'pointer' }}>✕</button>
                </div>
              ))}
              <button onClick={() => setFormData({ ...formData, testimonials: [...(formData.testimonials || []), { name: '', text: '', rating: 5 }] })} style={{ padding: '8px 16px', background: c.primary, color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', cursor: 'pointer', width: 'fit-content' }}>+ Agregar testimonio</button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'social' && (
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '24px' }}>📱 Redes Sociales y Contacto</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>Redes Sociales</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {Object.entries({ whatsapp: '💬 WhatsApp', instagram: '📸 Instagram', facebook: '👍 Facebook', tiktok: '🎵 TikTok' }).map(([key, label]) => (
                  <div key={key}>
                    <label style={subLabel}>{label}</label>
                    <input type="text" name={key} value={formData.socialMedia[key]} onChange={handleSocialChange} style={inputStyle} />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>Contacto</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={subLabel}>📍 Dirección</label>
                  <input type="text" name="address" value={formData.contact.address} onChange={handleContactChange} style={inputStyle} />
                </div>
                <div>
                  <label style={subLabel}>📞 Teléfono</label>
                  <input type="text" name="phone" value={formData.contact.phone} onChange={handleContactChange} style={inputStyle} />
                </div>
                <div>
                  <label style={subLabel}>🕒 Horario</label>
                  <textarea name="schedule" value={formData.contact.schedule} onChange={handleContactChange} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'content' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>🏠 Hero Section</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" name="heroTitle" value={formData.heroTitle} onChange={handleChange} placeholder="Título principal" style={inputStyle} />
              <input type="text" name="heroSubtitle" value={formData.heroSubtitle} onChange={handleChange} placeholder="Subtítulo" style={inputStyle} />
            </div>
          </div>
          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>📖 Sobre Nosotros</h2>
            <textarea name="about" value={formData.about} onChange={handleChange} placeholder="Descripción de tu clínica..." rows="5" style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>👋 Mensaje de Bienvenida</h2>
            <input type="text" name="welcomeMessage" value={formData.welcomeMessage} onChange={handleChange} placeholder="Bienvenido a..." style={inputStyle} />
          </div>
          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>📝 Texto del Footer</h2>
            <input type="text" name="footerText" value={formData.footerText} onChange={handleChange} placeholder="© 2026..." style={inputStyle} />
          </div>
        </div>
      )}

      {activeTab === 'services' && (
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>🦷 Servicios</h2>
            <button onClick={() => setFormData({ ...formData, services: [...formData.services, { name: '', icon: '🦷', description: '' }] })} style={{ padding: '8px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', cursor: 'pointer' }}>+ Agregar</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {formData.services.map((service, index) => (
              <div key={index} style={{ display: 'grid', gridTemplateColumns: '50px 1fr 1fr 40px', gap: '8px', alignItems: 'center', padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <input type="text" value={service.icon} onChange={(e) => { const u = [...formData.services]; u[index].icon = e.target.value; setFormData({ ...formData, services: u }) }} style={{ ...inputStyle, textAlign: 'center' }} />
                <input type="text" placeholder="Nombre" value={service.name} onChange={(e) => { const u = [...formData.services]; u[index].name = e.target.value; setFormData({ ...formData, services: u }) }} style={inputStyle} />
                <input type="text" placeholder="Descripción" value={service.description} onChange={(e) => { const u = [...formData.services]; u[index].description = e.target.value; setFormData({ ...formData, services: u }) }} style={inputStyle} />
                <button onClick={() => setFormData({ ...formData, services: formData.services.filter((_, i) => i !== index) })} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '18px', cursor: 'pointer' }}>✕</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const subLabel = { fontSize: '12px', color: '#64748b', marginBottom: '4px', display: 'block' }
const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }
