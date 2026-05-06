import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { sync } from '../utils/realtimeSync'
import { useAuth } from '../contexts/AuthContext'
import { useClinic } from '../contexts/ClinicContext'

const COLOR_PRESETS = [
  { name: 'Azul Clínico', primary: '#2563eb', secondary: '#1e40af', accent: '#10b981', bg: '#ffffff', surface: '#f8fafc', text: '#1e293b' },
  { name: 'Verde Salud', primary: '#059669', secondary: '#047857', accent: '#f59e0b', bg: '#ffffff', surface: '#ecfdf5', text: '#1e293b' },
  { name: 'Rosa Dental', primary: '#ec4899', secondary: '#db2777', accent: '#8b5cf6', bg: '#ffffff', surface: '#fdf2f8', text: '#1e293b' },
  { name: 'Elegante', primary: '#1e293b', secondary: '#0f172a', accent: '#fbbf24', bg: '#ffffff', surface: '#f8fafc', text: '#1e293b' },
  { name: 'Púrpura', primary: '#7c3aed', secondary: '#6d28d9', accent: '#06b6d4', bg: '#ffffff', surface: '#f5f3ff', text: '#1e293b' },
  { name: 'Coral', primary: '#f43f5e', secondary: '#e11d48', accent: '#14b8a6', bg: '#ffffff', surface: '#fff1f2', text: '#1e293b' },
  { name: 'Oro Luxury', primary: '#92400e', secondary: '#78350f', accent: '#f59e0b', bg: '#fffbeb', surface: '#fef3c7', text: '#451a03' },
  { name: 'Océano', primary: '#0284c7', secondary: '#0369a1', accent: '#06b6d4', bg: '#ffffff', surface: '#f0f9ff', text: '#0c4a6e' }
]

export default function Onboarding() {
  const navigate = useNavigate()
  const { loginAsClinicAdmin } = useAuth()
  const { setCurrentClinic } = useClinic()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [domainType, setDomainType] = useState('subdomain')
  const [logoPreview, setLogoPreview] = useState(null)
  const [heroPreview, setHeroPreview] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    subdomain: '',
    customDomain: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    presetIndex: 0,
    colors: COLOR_PRESETS[0],
    whatsapp: '',
    instagram: '',
    facebook: '',
    tiktok: '',
    services: [
      { name: 'Limpieza Dental', icon: '✨', description: 'Limpieza profesional y prevención' },
      { name: 'Ortodoncia', icon: '😁', description: 'Brackets y alineadores' },
      { name: 'Blanqueamiento', icon: '🦷', description: 'Dientes más blancos' },
      { name: 'Implantes', icon: '🔧', description: 'Implantes dentales' }
    ],
    heroTitle: '',
    heroSubtitle: ''
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const selectPreset = (index) => {
    setFormData({ ...formData, presetIndex: index, colors: COLOR_PRESETS[index] })
  }

  const handleImageUpload = async (e, type) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      alert('La imagen no debe superar 5MB')
      return
    }

    try {
      const base64 = await sync.uploadImage(file, type === 'logo' ? 300 : 1200)
      if (type === 'logo') setLogoPreview(base64)
      else setHeroPreview(base64)
    } catch (err) {
      alert(err.message)
    }
  }

  const addService = () => {
    setFormData({ ...formData, services: [...formData.services, { name: '', icon: '🦷', description: '' }] })
  }

  const removeService = (index) => {
    setFormData({ ...formData, services: formData.services.filter((_, i) => i !== index) })
  }

  const updateService = (index, field, value) => {
    const updated = [...formData.services]
    updated[index][field] = value
    setFormData({ ...formData, services: updated })
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError('')

    const subdomain = formData.subdomain.toLowerCase().replace(/[^a-z0-9-]/g, '')

    const allClinics = sync.getClinics()
    if (domainType === 'subdomain' && allClinics.find(c => c.subdomain === subdomain)) {
      setError('Ese subdominio ya está en uso')
      setLoading(false)
      return
    }

    const preset = formData.colors
    const clinicConfig = {
      name: formData.name,
      subdomain: domainType === 'subdomain' ? subdomain : formData.customDomain.replace(/^https?:\/\//, ''),
      customDomain: domainType === 'custom' ? formData.customDomain : null,
      email: formData.email,
      password: formData.password,
      logo: logoPreview,
      heroImage: heroPreview,
      colors: {
        primary: preset.primary,
        secondary: preset.secondary,
        accent: preset.accent,
        bg: preset.bg,
        surface: preset.surface,
        text: preset.text
      },
      socialMedia: {
        whatsapp: formData.whatsapp,
        instagram: formData.instagram,
        facebook: formData.facebook,
        tiktok: formData.tiktok
      },
      contact: {
        address: formData.address,
        phone: formData.phone,
        schedule: 'Lunes a Viernes: 8:00 AM - 6:00 PM\nSábado: 8:00 AM - 2:00 PM'
      },
      services: formData.services.filter(s => s.name),
      hero: {
        title: formData.heroTitle || formData.name,
        subtitle: formData.heroSubtitle || 'Tu sonrisa, nuestra prioridad'
      },
      welcomeMessage: `Bienvenido a ${formData.name}`,
      footerText: `© ${new Date().getFullYear()} ${formData.name}. Todos los derechos reservados.`,
      features: {
        appointments: true, patients: true, billing: true, accounting: true,
        reports: true, custom_branding: true, website: true, online_booking: true, whatsapp_integration: true
      },
      active: true
    }

    try {
      const created = sync.addClinic(clinicConfig)

      const loginResult = loginAsClinicAdmin(formData.email, formData.password)
      if (!loginResult.success) {
        setError('Error al crear la cuenta')
        setLoading(false)
        return
      }

      setCurrentClinic(created)

      const root = document.documentElement
      root.style.setProperty('--primary-color', created.colors.primary)
      root.style.setProperty('--secondary-color', created.colors.secondary)
      root.style.setProperty('--accent-color', created.colors.accent)
      root.style.setProperty('--background-color', created.colors.bg)
      root.style.setProperty('--surface-color', created.colors.surface)
      root.style.setProperty('--text-color', created.colors.text)

      navigate('/admin')
    } catch (err) {
      setError('Error al crear la clínica: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const c = formData.colors

  return (
    <div style={{ minHeight: '100vh', background: `linear-gradient(135deg, ${c.primary} 0%, ${c.secondary} 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ background: 'white', borderRadius: '20px', boxShadow: '0 25px 80px rgba(0,0,0,0.3)', maxWidth: '800px', width: '100%', maxHeight: '90vh', overflow: 'auto' }}>

        <div style={{ padding: '32px 48px 0', textAlign: 'center' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', margin: 0 }}>🦷 Configura tu Clínica</h1>
          <p style={{ color: '#64748b', marginTop: '4px' }}>Tu website profesional en minutos</p>
        </div>

        <div style={{ padding: '24px 48px 0', display: 'flex', gap: '8px' }}>
          {[1, 2, 3].map((s) => (
            <div key={s} style={{ flex: 1, height: '4px', background: s <= step ? c.primary : '#e2e8f0', borderRadius: '2px', transition: 'background 0.3s' }} />
          ))}
        </div>

        {error && <div style={{ margin: '16px 48px 0', padding: '12px', background: '#fee2e2', color: '#991b1b', borderRadius: '8px', fontSize: '14px' }}>{error}</div>}

        <div style={{ padding: '32px 48px 48px' }}>
          {step === 1 && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>📋 Información básica</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>Nombre de la clínica</label>
                  <input type="text" name="name" placeholder="Ej: Clínica Dental Sonrisa" value={formData.name} onChange={handleChange} style={inputStyle} />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>Tipo de dominio</label>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                    <button type="button" onClick={() => setDomainType('subdomain')} style={{ flex: 1, padding: '12px', background: domainType === 'subdomain' ? c.primary : '#f1f5f9', color: domainType === 'subdomain' ? 'white' : '#64748b', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
                      🌐 Subdominio gratis
                    </button>
                    <button type="button" onClick={() => setDomainType('custom')} style={{ flex: 1, padding: '12px', background: domainType === 'custom' ? c.primary : '#f1f5f9', color: domainType === 'custom' ? 'white' : '#64748b', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
                      🏷️ Mi dominio propio
                    </button>
                  </div>
                  {domainType === 'subdomain' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input type="text" name="subdomain" placeholder="mi-clinica" value={formData.subdomain} onChange={handleChange} style={{ ...inputStyle, flex: 1 }} />
                      <span style={{ fontSize: '13px', color: '#64748b', whiteSpace: 'nowrap' }}>.tudominio.com</span>
                    </div>
                  ) : (
                    <input type="text" name="customDomain" placeholder="www.miclinica.com" value={formData.customDomain} onChange={handleChange} style={inputStyle} />
                  )}
                </div>

                <div>
                  <label style={labelStyle}>Email del administrador</label>
                  <input type="email" name="email" placeholder="admin@tuclinica.com" value={formData.email} onChange={handleChange} style={inputStyle} />
                </div>

                <div>
                  <label style={labelStyle}>Contraseña</label>
                  <input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} style={inputStyle} />
                </div>

                <div>
                  <label style={labelStyle}>Teléfono</label>
                  <input type="text" name="phone" placeholder="+57 300 123 4567" value={formData.phone} onChange={handleChange} style={inputStyle} />
                </div>

                <div>
                  <label style={labelStyle}>Dirección</label>
                  <input type="text" name="address" placeholder="Calle 123, Ciudad" value={formData.address} onChange={handleChange} style={inputStyle} />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>📷 Logo de la clínica</label>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ width: '100px', height: '100px', border: '2px dashed #d1d5db', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: '#f9fafb', cursor: 'pointer', flexShrink: 0 }} onClick={() => document.getElementById('logo-input').click()}>
                      {logoPreview ? <img src={logoPreview} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: '32px' }}>📁</span>}
                      <input id="logo-input" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => handleImageUpload(e, 'logo')} style={{ display: 'none' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '14px', color: '#64748b', margin: '0 0 4px' }}>Clic en el cuadro para subir</p>
                      <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>PNG, JPG o WebP (máx 5MB). Recomendado: 300x300px</p>
                    </div>
                  </div>
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>🖼️ Imagen de portada</label>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ width: '160px', height: '80px', border: '2px dashed #d1d5db', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: '#f9fafb', cursor: 'pointer', flexShrink: 0 }} onClick={() => document.getElementById('hero-input').click()}>
                      {heroPreview ? <img src={heroPreview} alt="Hero" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: '32px' }}>🏔️</span>}
                      <input id="hero-input" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => handleImageUpload(e, 'hero')} style={{ display: 'none' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '14px', color: '#64748b', margin: '0 0 4px' }}>Imagen principal del website</p>
                      <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>JPG o PNG (máx 5MB). Recomendado: 1200x600px</p>
                    </div>
                  </div>
                </div>
              </div>

              <button onClick={() => setStep(2)} disabled={!formData.name || (domainType === 'subdomain' ? !formData.subdomain : !formData.customDomain) || !formData.email || !formData.password} style={{ ...btnPrimary, marginTop: '24px', opacity: formData.name && (domainType === 'subdomain' ? formData.subdomain : formData.customDomain) && formData.email && formData.password ? 1 : 0.5 }}>
                Siguiente → Diseño y redes →
              </button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>🎨 Diseño y Redes Sociales</h2>

              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>Elige un estilo</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                  {COLOR_PRESETS.map((preset, idx) => (
                    <div key={idx} onClick={() => selectPreset(idx)} style={{ padding: '12px', border: formData.presetIndex === idx ? `3px solid ${preset.primary}` : '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', textAlign: 'center', background: formData.presetIndex === idx ? `${preset.primary}08` : 'white', transition: 'all 0.2s' }}>
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', marginBottom: '6px' }}>
                        <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: preset.primary }} />
                        <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: preset.secondary }} />
                        <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: preset.accent }} />
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: '500' }}>{preset.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>Redes Sociales</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={subLabel}>💬 WhatsApp (número con código)</label>
                    <input type="text" name="whatsapp" placeholder="573001234567" value={formData.whatsapp} onChange={handleChange} style={inputStyle} />
                  </div>
                  <div>
                    <label style={subLabel}>📸 Instagram</label>
                    <input type="text" name="instagram" placeholder="tu_clinica" value={formData.instagram} onChange={handleChange} style={inputStyle} />
                  </div>
                  <div>
                    <label style={subLabel}>👍 Facebook</label>
                    <input type="text" name="facebook" placeholder="tuclinica" value={formData.facebook} onChange={handleChange} style={inputStyle} />
                  </div>
                  <div>
                    <label style={subLabel}>🎵 TikTok</label>
                    <input type="text" name="tiktok" placeholder="@tuclinica" value={formData.tiktok} onChange={handleChange} style={inputStyle} />
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>Texto del Hero</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <input type="text" name="heroTitle" placeholder="Título principal" value={formData.heroTitle} onChange={handleChange} style={inputStyle} />
                  <input type="text" name="heroSubtitle" placeholder="Subtítulo" value={formData.heroSubtitle} onChange={handleChange} style={inputStyle} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setStep(1)} style={btnSecondary}>← Atrás</button>
                <button onClick={() => setStep(3)} style={{ ...btnPrimary, flex: 2 }}>Siguiente → Servicios →</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>🦷 Servicios y Finalizar</h2>

              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>Servicios que ofreces</label>
                {formData.services.map((service, index) => (
                  <div key={index} style={{ display: 'grid', gridTemplateColumns: '50px 1fr 1fr 40px', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                    <input type="text" value={service.icon} onChange={(e) => updateService(index, 'icon', e.target.value)} style={{ ...inputStyle, textAlign: 'center' }} />
                    <input type="text" placeholder="Nombre" value={service.name} onChange={(e) => updateService(index, 'name', e.target.value)} style={inputStyle} />
                    <input type="text" placeholder="Descripción" value={service.description} onChange={(e) => updateService(index, 'description', e.target.value)} style={inputStyle} />
                    <button type="button" onClick={() => removeService(index)} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '18px', cursor: 'pointer' }}>✕</button>
                  </div>
                ))}
                <button type="button" onClick={addService} style={{ padding: '8px 16px', background: c.primary, color: 'white', border: 'none', borderRadius: '6px', fontSize: '13px', cursor: 'pointer', marginTop: '8px' }}>+ Agregar servicio</button>
              </div>

              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '12px', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>Resumen</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '13px' }}>
                  <p><strong>Clínica:</strong> {formData.name}</p>
                  <p><strong>Dominio:</strong> {domainType === 'subdomain' ? `${formData.subdomain}.tudominio.com` : formData.customDomain}</p>
                  <p><strong>WhatsApp:</strong> {formData.whatsapp || 'No configurado'}</p>
                  <p><strong>Servicios:</strong> {formData.services.filter(s => s.name).length}</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setStep(2)} style={btnSecondary}>← Atrás</button>
                <button onClick={handleSubmit} disabled={loading} style={{ ...btnPrimary, flex: 2, background: loading ? '#94a3b8' : `linear-gradient(135deg, #10b981, #059669)` }}>
                  {loading ? 'Creando...' : '🚀 Crear mi clínica'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151', fontSize: '14px' }
const subLabel = { fontSize: '12px', color: '#64748b', marginBottom: '4px', display: 'block' }
const inputStyle = { width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }
const btnPrimary = { padding: '12px 24px', background: 'linear-gradient(135deg, #2563eb, #1e40af)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', flex: 2 }
const btnSecondary = { flex: 1, padding: '12px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '15px', cursor: 'pointer' }
