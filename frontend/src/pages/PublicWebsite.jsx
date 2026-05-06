import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import WhatsAppButton from '../components/WhatsAppButton'

const API_URL = 'http://localhost:8080/api/v1'

export default function PublicWebsite() {
  const { subdomain } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showBooking, setShowBooking] = useState(false)
  const [showContact, setShowContact] = useState(false)
  const [contactSuccess, setContactSuccess] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState(false)

  const loadWebsite = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/public/website/${subdomain}`)
      setData(res.data)
      document.title = res.data.tenant.name + ' - Clínica Dental'
      const meta = document.querySelector('meta[name="description"]')
      if (meta) meta.content = res.data.tenant.name + ' - Cuidamos tu sonrisa con profesionales expertos'
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar')
    } finally {
      setLoading(false)
    }
  }, [subdomain])

  useEffect(() => { loadWebsite() }, [loadWebsite])

  if (loading) return <LoadingState />
  if (error || !data) return <ErrorState message={error} />

  const { tenant, design, isPublished, dentists, services } = data
  const theme = design?.theme || getDefaultTheme()
  const sections = design?.sections || []
  const c = theme.colors || {}

  if (isPublished && sections.length > 0) {
    return <PublishedSite sections={sections} theme={theme} tenant={tenant} dentists={dentists} services={services}
      onBook={() => setShowBooking(true)} colors={c} />
  }

  return <BasicSite tenant={tenant} services={services} theme={theme} colors={c}
    onBook={() => setShowBooking(true)} onContact={() => setShowContact(true)}
    contactSuccess={contactSuccess} setContactSuccess={setContactSuccess}
    showBooking={showBooking} setShowBooking={setShowBooking} setBookingSuccess={setBookingSuccess} />
}

function PublishedSite({ sections, theme, tenant, services, onBook, colors }) {
  const c = colors || theme.colors || {}
  return (
    <div style={{ fontFamily: theme.fontFamily || 'Inter, sans-serif', color: c.text || '#1e293b', background: c.background || '#ffffff', minHeight: '100vh' }}>
      <PublishedNavbar tenant={tenant} colors={c} onBook={onBook} />
      {sections.filter(s => !s.styles?.hidden).map(section => (
        <PublishedSection key={section.id} section={section} theme={theme} colors={c} onBook={onBook} />
      ))}
      <PublishedFooter tenant={tenant} colors={c} />
      {tenant.phone && <WhatsAppButton phoneNumber={tenant.phone.replace(/[^0-9]/g, '')} />}
    </div>
  )
}

function PublishedNavbar({ tenant, colors, onBook }) {
  const c = colors
  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', borderBottom: `1px solid ${c.surface || '#f1f5f9'}` }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '20px', fontWeight: '700', color: c.primary }}>{tenant.name}</span>
        <button onClick={onBook} style={{ padding: '10px 24px', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>Agendar Cita</button>
      </div>
    </nav>
  )
}

function PublishedSection({ section, theme, colors, onBook }) {
  const c = colors
  const styles = section.styles || {}
  const content = section.content || {}
  const padding = styles.padding || '80px 24px'
  const bgColor = styles.bgColor !== 'transparent' ? styles.bgColor : 'transparent'
  const textAlign = styles.textAlign || 'center'
  const borderRadius = theme.borderRadius || '12px'
  const fontFamily = theme.fontFamily || 'Inter, sans-serif'

  if (styles.hidden) return null

  const renderHero = () => (
    <section style={{ padding, background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, textAlign, fontFamily, color: 'white', minHeight: '70vh', display: 'flex', alignItems: 'center' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'inline-block', padding: '8px 20px', background: 'rgba(255,255,255,0.15)', borderRadius: '20px', fontSize: '14px', marginBottom: '24px' }}>Excelencia en cuidado dental</div>
        <h1 style={{ fontSize: 'clamp(36px, 6vw, 64px)', fontWeight: '900', marginBottom: '24px', lineHeight: '1.1' }}>{content.title}</h1>
        <p style={{ fontSize: 'clamp(16px, 2vw, 20px)', opacity: 0.9, maxWidth: '600px', margin: '0 auto 40px', lineHeight: '1.6' }}>{content.subtitle}</p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={onBook} style={{ padding: '16px 40px', background: 'white', color: c.primary, border: 'none', borderRadius, fontSize: '16px', fontWeight: '700', cursor: 'pointer' }}>{content.buttonText || 'Agendar'}</button>
          {content.secondaryButtonText && <button style={{ padding: '16px 40px', background: 'transparent', color: 'white', border: '2px solid rgba(255,255,255,0.5)', borderRadius, fontSize: '16px', fontWeight: '600', cursor: 'pointer' }}>{content.secondaryButtonText}</button>}
        </div>
      </div>
    </section>
  )

  const renderServices = () => (
    <section style={{ padding, background: bgColor, textAlign, fontFamily }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <span style={{ color: c.primary, fontWeight: '600', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '2px' }}>Lo que ofrecemos</span>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: '800', margin: '8px 0 16px', color: c.text }}>{content.title}</h2>
          <p style={{ color: '#64748b', fontSize: '16px', maxWidth: '600px', margin: '0 auto' }}>{content.subtitle}</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          {[{ icon: '✨', name: 'Limpieza Dental' }, { icon: '😁', name: 'Ortodoncia' }, { icon: '🦷', name: 'Blanqueamiento' }, { icon: '🔧', name: 'Implantes' }, { icon: '👶', name: 'Pediatría' }, { icon: '🏥', name: 'Cirugía' }].map((s, i) => (
            <div key={i} style={{ background: 'white', borderRadius, padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: `1px solid ${c.surface || '#f1f5f9'}` }}>
              <div style={{ width: '56px', height: '56px', background: `${c.primary}10`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', marginBottom: '16px' }}>{s.icon}</div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', margin: '0 0 8px', color: c.text }}>{s.name}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  )

  const renderContact = () => (
    <section style={{ padding, background: bgColor, textAlign, fontFamily }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: '800', margin: '0 0 16px', color: c.text }}>{content.title}</h2>
        <p style={{ color: '#64748b', fontSize: '16px', marginBottom: '32px' }}>{content.subtitle}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
          <div>
            <p>📍 {content.address}</p>
            <p>📞 {content.phone}</p>
            <p>🕒 {content.schedule}</p>
          </div>
          <ContactFormPublic subdomain={window.location.pathname.split('/')[2]} />
        </div>
      </div>
    </section>
  )

  const renderTestimonials = () => (
    <section style={{ padding, background: bgColor, textAlign, fontFamily }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: '800', margin: '0 0 32px', color: c.text }}>{content.title}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          {[{ name: 'María García', text: 'Excelente atención' }, { name: 'Carlos López', text: 'Muy profesionales' }, { name: 'Ana Martínez', text: 'Resultados increíbles' }].map((t, i) => (
            <div key={i} style={{ background: 'white', borderRadius, padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: '20px', marginBottom: '12px' }}>⭐⭐⭐⭐⭐</div>
              <p style={{ color: '#64748b', fontStyle: 'italic' }}>"{t.text}"</p>
              <p style={{ fontWeight: '600', marginTop: '12px' }}>{t.name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )

  const renderAbout = () => (
    <section style={{ padding, background: bgColor, textAlign: 'left', fontFamily }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: '800', margin: '0 0 16px', color: c.text }}>{content.title}</h2>
          <p style={{ color: '#64748b', fontSize: '16px', lineHeight: '1.8' }}>{content.description}</p>
        </div>
        <div style={{ borderRadius: '20px', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '120px' }}>🦷</div>
      </div>
    </section>
  )

  const renderCta = () => (
    <section style={{ padding: '80px 24px', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, textAlign: 'center', fontFamily, color: 'white' }}>
      <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: '800', marginBottom: '16px' }}>{content.title}</h2>
      <p style={{ fontSize: '16px', opacity: 0.9, marginBottom: '32px' }}>{content.subtitle}</p>
      <button onClick={onBook} style={{ padding: '16px 40px', background: 'white', color: c.primary, border: 'none', borderRadius, fontSize: '16px', fontWeight: '700', cursor: 'pointer' }}>{content.buttonText || 'Reservar'}</button>
    </section>
  )

  const renderStats = () => (
    <section style={{ padding: '60px 24px', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, color: 'white', textAlign: 'center', fontFamily }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px' }}>
        {[{ num: '+15', label: 'Años' }, { num: '+5000', label: 'Pacientes' }, { num: '+20', label: 'Tratamientos' }, { num: '98%', label: 'Satisfacción' }].map((s, i) => (
          <div key={i}><div style={{ fontSize: '36px', fontWeight: '800' }}>{s.num}</div><div style={{ fontSize: '14px', opacity: 0.8 }}>{s.label}</div></div>
        ))}
      </div>
    </section>
  )

  const renderFooter = () => (
    <footer style={{ padding: '60px 24px 32px', background: c.background === '#0f172a' ? '#0f172a' : '#1e293b', color: 'white', textAlign: 'center', fontFamily }}>
      <h4 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>🦷 {content.companyName || 'DentalCare'}</h4>
      <p style={{ fontSize: '14px', color: '#94a3b8' }}>{content.copyright}</p>
    </footer>
  )

  const renderers = {
    hero: renderHero, navbar: () => null, stats: renderStats, services: renderServices,
    about: renderAbout, testimonials: renderTestimonials, team: () => null, gallery: () => null,
    faq: () => null, contact: renderContact, cta: renderCta, booking: () => null,
    map: () => null, social: () => null, footer: renderFooter
  }

  return (
    <div style={{ outline: 'none' }}>
      {renderers[section.type] ? renderers[section.type]() : <section style={{ padding, background: bgColor, textAlign, fontFamily }}><div style={{ maxWidth: '1200px', margin: '0 auto' }}><h2>{content.title || section.type}</h2></div></section>}
    </div>
  )
}

function PublishedFooter({ tenant, colors }) {
  const c = colors
  return (
    <footer style={{ padding: '48px 24px 24px', background: '#0f172a', color: 'white', textAlign: 'center' }}>
      <span style={{ fontSize: '18px', fontWeight: '700' }}>🦷 {tenant.name}</span>
      <p style={{ fontSize: '14px', opacity: 0.6, marginTop: '16px' }}>{tenant.address}</p>
      <p style={{ fontSize: '14px', opacity: 0.6 }}>{tenant.phone} | {tenant.email}</p>
      <p style={{ fontSize: '12px', opacity: 0.4, marginTop: '24px' }}>© {new Date().getFullYear()} {tenant.name}</p>
    </footer>
  )
}

function ContactFormPublic({ subdomain }) {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post(`${API_URL}/public/contact`, { subdomain, ...form })
      setSent(true)
      setTimeout(() => setSent(false), 5000)
      setForm({ name: '', email: '', phone: '', message: '' })
    } catch (err) {
      console.error('Contact error:', err)
    }
  }

  if (sent) return <div style={{ textAlign: 'center', padding: '32px' }}><div style={{ fontSize: '48px', marginBottom: '12px' }}>✅</div><h3>¡Mensaje enviado!</h3></div>

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <input placeholder="Nombre" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} style={inputStyle} />
      <input type="email" placeholder="Email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} style={inputStyle} />
      <input placeholder="Teléfono" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} style={inputStyle} />
      <textarea placeholder="Mensaje" required rows={3} value={form.message} onChange={e => setForm({...form, message: e.target.value})} style={{ ...inputStyle, resize: 'vertical' }} />
      <button type="submit" style={{ ...inputStyle, background: '#2563eb', color: 'white', fontWeight: '600', cursor: 'pointer', border: 'none' }}>Enviar</button>
    </form>
  )
}

function BookingModal({ subdomain, services, dentists, onClose, onSuccess, colors }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ patientName: '', patientEmail: '', patientPhone: '', serviceName: '', dentistId: '', preferredDate: '', preferredTime: '', message: '' })
  const [availableSlots, setAvailableSlots] = useState([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const c = colors || { primary: '#2563eb', secondary: '#1e40af' }

  const fetchSlots = async (date) => {
    if (!date) return
    setLoadingSlots(true)
    try {
      const res = await axios.get(`${API_URL}/public/availability`, { params: { subdomain, date, dentistId: form.dentistId || undefined } })
      setAvailableSlots(res.data.slots)
    } catch (err) { console.error(err) } finally { setLoadingSlots(false) }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post(`${API_URL}/public/bookings`, { subdomain, ...form })
      setStep(3)
      onSuccess?.()
    } catch (err) { console.error(err) }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' }} onClick={onClose}>
      <div style={{ background: 'white', borderRadius: '20px', maxWidth: '500px', width: '100%', maxHeight: '90vh', overflow: 'auto', padding: '32px' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '700', color: c.primary }}>Agendar Cita</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>✕</button>
        </div>

        {step === 3 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>✅</div>
            <h3>¡Reserva creada!</h3>
            <p style={{ color: '#64748b' }}>Recibirás confirmación por email</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <input placeholder="Nombre completo" required value={form.patientName} onChange={e => setForm({...form, patientName: e.target.value})} style={inputStyle} />
            <input type="email" placeholder="Email" required value={form.patientEmail} onChange={e => setForm({...form, patientEmail: e.target.value})} style={inputStyle} />
            <input placeholder="Teléfono" value={form.patientPhone} onChange={e => setForm({...form, patientPhone: e.target.value})} style={inputStyle} />

            <select required value={form.serviceName} onChange={e => setForm({...form, serviceName: e.target.value})} style={inputStyle}>
              <option value="">Seleccionar servicio</option>
              {services?.map((s, i) => <option key={i} value={s.name}>{s.name}</option>)}
            </select>

            {dentists?.length > 0 && (
              <select value={form.dentistId} onChange={e => setForm({...form, dentistId: e.target.value})} style={inputStyle}>
                <option value="">Cualquier dentista</option>
                {dentists.map(d => <option key={d.id} value={d.id}>{d.name} - {d.specialty}</option>)}
              </select>
            )}

            <input type="date" required value={form.preferredDate} onChange={e => { setForm({...form, preferredDate: e.target.value, preferredTime: ''}); fetchSlots(e.target.value) }} style={inputStyle} min={new Date().toISOString().split('T')[0]} />

            {loadingSlots && <p style={{ color: '#64748b', fontSize: '14px' }}>Cargando horarios...</p>}
            {!loadingSlots && availableSlots.length > 0 && (
              <div>
                <label style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px', display: 'block' }}>Horarios disponibles:</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {availableSlots.map(slot => (
                    <button key={slot} type="button" onClick={() => setForm({...form, preferredTime: slot})}
                      style={{ padding: '8px 16px', background: form.preferredTime === slot ? c.primary : '#f1f5f9', color: form.preferredTime === slot ? 'white' : '#1e293b', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontWeight: form.preferredTime === slot ? '600' : '400' }}>
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <textarea placeholder="Mensaje (opcional)" rows={2} value={form.message} onChange={e => setForm({...form, message: e.target.value})} style={{ ...inputStyle, resize: 'vertical' }} />

            <button type="submit" disabled={!form.preferredTime} style={{ padding: '16px', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: '600', cursor: form.preferredTime ? 'pointer' : 'not-allowed', opacity: form.preferredTime ? 1 : 0.5 }}>
              Confirmar Cita
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

function BasicSite({ tenant, services, theme, colors, onBook, contactSuccess, setContactSuccess, showBooking, setShowBooking, setBookingSuccess }) {
  const c = colors || theme.colors || {}

  const handleContactSubmit = async (e) => {
    e.preventDefault()
    const form = e.target
    try {
      await axios.post(`${API_URL}/public/contact`, {
        subdomain: window.location.pathname.split('/')[2],
        name: form[0].value,
        email: form[1].value,
        message: form[2].value
      })
      setContactSuccess(true)
      setTimeout(() => setContactSuccess(false), 5000)
      form.reset()
    } catch (err) { console.error(err) }
  }

  return (
    <div style={{ fontFamily: theme.fontFamily || 'Inter, sans-serif', color: c.text || '#1e293b', background: c.background || '#ffffff' }}>
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, background: 'rgba(255,255,255,0.98)', backdropFilter: 'blur(10px)', borderBottom: `1px solid ${c.surface || '#f1f5f9'}` }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '20px', fontWeight: '700', color: c.primary }}>{tenant.name}</span>
          <button onClick={onBook} style={{ padding: '10px 24px', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>Agendar Cita</button>
        </div>
      </nav>

      <section style={{ paddingTop: '80px', minHeight: '90vh', display: 'flex', alignItems: 'center', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, color: 'white', textAlign: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '60px 24px' }}>
          <h1 style={{ fontSize: 'clamp(36px, 6vw, 64px)', fontWeight: '900', marginBottom: '24px' }}>{tenant.name}</h1>
          <p style={{ fontSize: 'clamp(16px, 2vw, 20px)', opacity: 0.9, marginBottom: '40px' }}>Cuidamos tu sonrisa con la mejor tecnología y profesionales</p>
          <button onClick={onBook} style={{ padding: '16px 40px', background: 'white', color: c.primary, border: 'none', borderRadius: '16px', fontSize: '16px', fontWeight: '700', cursor: 'pointer' }}>📅 Reservar Ahora</button>
        </div>
      </section>

      <section style={{ padding: '80px 24px', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: '800', textAlign: 'center', marginBottom: '48px', color: c.text }}>Nuestros Servicios</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          {services?.map((s, i) => (
            <div key={i} style={{ background: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: `1px solid ${c.surface || '#f1f5f9'}` }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px', color: c.text }}>{s.name}</h3>
              <p style={{ color: '#64748b', fontSize: '14px' }}>{s.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="contacto" style={{ padding: '80px 24px', background: c.surface || '#f8fafc' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px' }}>
          <div>
            <h2 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '24px', color: c.text }}>Contacto</h2>
            <p>📍 {tenant.address || 'Dirección no configurada'}</p>
            <p>📞 {tenant.phone || 'Teléfono no configurado'}</p>
            <p>📧 {tenant.email}</p>
          </div>
          {contactSuccess ? (
            <div style={{ textAlign: 'center', padding: '32px', background: 'white', borderRadius: '16px' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>✅</div>
              <h3>¡Mensaje enviado!</h3>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} style={{ background: 'white', padding: '32px', borderRadius: '16px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>Envíanos un mensaje</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <input type="text" placeholder="Nombre" required style={inputStyle} />
                <input type="email" placeholder="Email" required style={inputStyle} />
                <textarea placeholder="Mensaje" rows={4} required style={{ ...inputStyle, resize: 'vertical' }} />
                <button type="submit" style={{ padding: '14px', background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`, color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' }}>Enviar</button>
              </div>
            </form>
          )}
        </div>
      </section>

      <footer style={{ background: '#0f172a', color: 'white', padding: '48px 24px 24px', textAlign: 'center' }}>
        <span style={{ fontSize: '18px', fontWeight: '700' }}>🦷 {tenant.name}</span>
        <p style={{ fontSize: '14px', opacity: 0.6, marginTop: '16px' }}>© {new Date().getFullYear()} {tenant.name}</p>
      </footer>

      {showBooking && <BookingModal subdomain={window.location.pathname.split('/')[2]} services={services} colors={c} onClose={() => setShowBooking(false)} onSuccess={() => { setShowBooking(false); setBookingSuccess(true); setTimeout(() => setBookingSuccess(false), 5000) }} />}
    </div>
  )
}

function LoadingState() {
  return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}><p style={{ color: '#64748b' }}>Cargando...</p></div>
}

function ErrorState({ message }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '48px', marginBottom: '16px' }}>🦷</h1>
        <h2 style={{ fontSize: '24px', color: '#1e293b' }}>Sitio no disponible</h2>
        <p style={{ color: '#64748b', marginTop: '8px' }}>{message || 'Este website aún no ha sido configurado'}</p>
      </div>
    </div>
  )
}

function getDefaultTheme() {
  return {
    colors: { primary: '#2563eb', secondary: '#1e40af', accent: '#10b981', background: '#ffffff', text: '#1e293b', surface: '#f8fafc' },
    fontFamily: 'Inter, sans-serif'
  }
}

const inputStyle = { padding: '14px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', width: '100%', boxSizing: 'border-box' }
