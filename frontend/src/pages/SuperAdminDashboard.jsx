import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { sync } from '../utils/realtimeSync'
import { useAuth } from '../contexts/AuthContext'

const COLOR_PRESETS = [
  { name: 'Azul', primary: '#2563eb', secondary: '#1e40af', accent: '#10b981', bg: '#ffffff', surface: '#f8fafc', text: '#1e293b' },
  { name: 'Verde', primary: '#059669', secondary: '#047857', accent: '#f59e0b', bg: '#ffffff', surface: '#ecfdf5', text: '#1e293b' },
  { name: 'Rosa', primary: '#ec4899', secondary: '#db2777', accent: '#8b5cf6', bg: '#ffffff', surface: '#fdf2f8', text: '#1e293b' },
  { name: 'Elegante', primary: '#1e293b', secondary: '#0f172a', accent: '#fbbf24', bg: '#ffffff', surface: '#f8fafc', text: '#1e293b' },
  { name: 'Púrpura', primary: '#7c3aed', secondary: '#6d28d9', accent: '#06b6d4', bg: '#ffffff', surface: '#f5f3ff', text: '#1e293b' }
]

export default function SuperAdminDashboard() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [clinics, setClinics] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedClinic, setSelectedClinic] = useState(null)
  const [showClinicModal, setShowClinicModal] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [createdCredentials, setCreatedCredentials] = useState(null)

  const [newClinic, setNewClinic] = useState({
    name: '',
    subdomain: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    presetIndex: 0,
    whatsapp: '',
    instagram: '',
    facebook: '',
    services: [
      { name: 'Limpieza Dental', icon: '✨', description: 'Limpieza profesional' },
      { name: 'Ortodoncia', icon: '😁', description: 'Brackets y alineadores' },
      { name: 'Blanqueamiento', icon: '🦷', description: 'Dientes más blancos' }
    ]
  })

  const refreshClinics = () => {
    const allClinics = sync.getClinics()
    const bookings = sync.getBookings()
    const enriched = allClinics.map(clinic => ({
      ...clinic,
      totalBookings: bookings.filter(b => String(b.clinicId) === String(clinic.id)).length,
      status: clinic.active !== false ? 'active' : 'suspended',
      createdAt: clinic.createdAt || new Date().toISOString()
    }))
    setClinics(enriched)
  }

  useEffect(() => {
    refreshClinics()
    const unsub = sync.on('clinicsUpdated', () => refreshClinics())
    return unsub
  }, [])

  const totalClinics = clinics.length
  const activeClinics = clinics.filter(c => c.status === 'active').length
  const totalBookings = clinics.reduce((sum, c) => sum + c.totalBookings, 0)

  const filteredClinics = clinics.filter(c => {
    const matchesSearch = c.name?.toLowerCase().includes(searchTerm.toLowerCase()) || c.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || c.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const toggleStatus = (id) => {
    sync.updateClinic(id, { active: !clinics.find(c => String(c.id) === String(id))?.active })
    refreshClinics()
  }

  const deleteClinic = (id) => {
    if (!confirm('¿Eliminar esta clínica permanentemente?')) return
    sync.deleteClinic(id)
    refreshClinics()
  }

  const viewClinic = (clinic) => {
    setSelectedClinic(clinic)
    setShowClinicModal(true)
  }

  const handleCreateClinic = (e) => {
    e.preventDefault()

    const preset = COLOR_PRESETS[newClinic.presetIndex]
    const subdomain = newClinic.subdomain.toLowerCase().replace(/[^a-z0-9-]/g, '')

    const clinicConfig = {
      name: newClinic.name,
      subdomain,
      email: newClinic.email,
      password: newClinic.password,
      colors: {
        primary: preset.primary,
        secondary: preset.secondary,
        accent: preset.accent,
        bg: preset.bg,
        surface: preset.surface,
        text: preset.text
      },
      socialMedia: {
        whatsapp: newClinic.whatsapp,
        instagram: newClinic.instagram,
        facebook: newClinic.facebook,
        tiktok: ''
      },
      contact: {
        address: newClinic.address,
        phone: newClinic.phone,
        schedule: 'Lunes a Viernes: 8:00 AM - 6:00 PM\nSábado: 8:00 AM - 2:00 PM'
      },
      services: newClinic.services,
      hero: {
        title: newClinic.name,
        subtitle: 'Tu sonrisa, nuestra prioridad'
      },
      welcomeMessage: `Bienvenido a ${newClinic.name}`,
      footerText: `© ${new Date().getFullYear()} ${newClinic.name}. Todos los derechos reservados.`,
      features: {
        appointments: true, patients: true, billing: true, accounting: true,
        reports: true, custom_branding: true, website: true, online_booking: true, whatsapp_integration: true
      },
      active: true
    }

    const created = sync.addClinic(clinicConfig)

    setCreatedCredentials({
      url: `${window.location.origin}/w/${created.subdomain}`,
      adminUrl: `${window.location.origin}/admin`,
      email: newClinic.email,
      password: newClinic.password
    })

    refreshClinics()
  }

  const tabs = [
    { id: 'overview', label: '📊 Overview' },
    { id: 'clinics', label: '🏥 Clínicas' },
    { id: 'payments', label: '💰 Pagos' },
    { id: 'analytics', label: '📈 Analytics' }
  ]

  const statusColors = { active: '#10b981', suspended: '#ef4444', pending: '#f59e0b' }

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9' }}>
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>👑</div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>Super Admin Panel</h1>
            <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>Gestión de Plataforma SaaS</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button onClick={() => { setShowCreateModal(true); setCreatedCredentials(null); setNewClinic({ name: '', subdomain: '', email: '', password: '', phone: '', address: '', presetIndex: 0, whatsapp: '', instagram: '', facebook: '', services: [{ name: 'Limpieza Dental', icon: '✨', description: 'Limpieza profesional' }, { name: 'Ortodoncia', icon: '😁', description: 'Brackets y alineadores' }, { name: 'Blanqueamiento', icon: '🦷', description: 'Dientes más blancos' }] }) }} style={{ padding: '10px 20px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>+ Crear Clínica</button>
          <button onClick={() => { logout(); navigate('/superadmin/login') }} style={{ padding: '10px 20px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}>Cerrar Sesión</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '24px', padding: '32px' }}>
        <div style={{ width: '240px', flexShrink: 0 }}>
          <div style={{ background: 'white', borderRadius: '12px', padding: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ width: '100%', padding: '12px 16px', background: activeTab === tab.id ? '#6366f1' : 'transparent', color: activeTab === tab.id ? 'white' : '#475569', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', textAlign: 'left', marginBottom: '4px' }}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ flex: 1 }}>
          {activeTab === 'overview' && (
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '24px' }}>Dashboard Global</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
                {[
                  { label: 'Total Clínicas', value: totalClinics, icon: '🏥', bg: '#e0e7ff', color: '#6366f1' },
                  { label: 'Activas', value: activeClinics, icon: '✅', bg: '#d1fae5', color: '#10b981' },
                  { label: 'Reservas Totales', value: totalBookings, icon: '📅', bg: '#cffafe', color: '#06b6d4' },
                  { label: 'Suspendidas', value: clinics.filter(c => c.status === 'suspended').length, icon: '⛔', bg: '#fee2e2', color: '#ef4444' }
                ].map((stat, i) => (
                  <div key={i} style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>{stat.label}</p>
                        <p style={{ fontSize: '32px', fontWeight: '800', margin: '8px 0 0', color: stat.color }}>{stat.value}</p>
                      </div>
                      <div style={{ width: '48px', height: '48px', background: stat.bg, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>{stat.icon}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Últimas Clínicas</h3>
                {clinics.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    <p style={{ fontSize: '48px', marginBottom: '16px' }}>🏥</p>
                    <p>No hay clínicas. Haz clic en "+ Crear Clínica" para empezar.</p>
                  </div>
                ) : (
                  clinics.slice(-5).reverse().map(clinic => (
                    <div key={clinic.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: '#f8fafc', borderRadius: '8px', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', background: clinic.colors?.primary || '#6366f1', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700' }}>
                          {clinic.logo ? <img src={clinic.logo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} /> : clinic.name?.charAt(0)}
                        </div>
                        <div>
                          <p style={{ fontWeight: '600', margin: 0 }}>{clinic.name}</p>
                          <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>{clinic.email}</p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <span style={{ padding: '4px 12px', background: `${statusColors[clinic.status]}20`, color: statusColors[clinic.status], borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>{clinic.status === 'active' ? 'Activa' : 'Suspendida'}</span>
                        <span style={{ fontSize: '13px', color: '#64748b' }}>{new Date(clinic.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'clinics' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>Gestión de Clínicas</h2>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input type="text" placeholder="Buscar clínica..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ padding: '10px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }} />
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ padding: '10px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}>
                    <option value="all">Todas</option>
                    <option value="active">Activas</option>
                    <option value="suspended">Suspendidas</option>
                  </select>
                </div>
              </div>

              <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Clínica</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Email</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Subdominio</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Estado</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Reservas</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredClinics.map(clinic => (
                      <tr key={clinic.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '36px', height: '36px', background: clinic.colors?.primary || '#6366f1', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '14px' }}>
                              {clinic.logo ? <img src={clinic.logo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} /> : clinic.name?.charAt(0)}
                            </div>
                            <span style={{ fontWeight: '600' }}>{clinic.name}</span>
                          </div>
                        </td>
                        <td style={{ padding: '16px', fontSize: '14px', color: '#64748b' }}>{clinic.email}</td>
                        <td style={{ padding: '16px', fontSize: '14px', color: '#64748b' }}>/w/{clinic.subdomain}</td>
                        <td style={{ padding: '16px' }}>
                          <span style={{ padding: '4px 12px', background: `${statusColors[clinic.status]}20`, color: statusColors[clinic.status], borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>{clinic.status === 'active' ? 'Activa' : 'Suspendida'}</span>
                        </td>
                        <td style={{ padding: '16px', fontSize: '14px' }}>{clinic.totalBookings}</td>
                        <td style={{ padding: '16px' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <a href={`/w/${clinic.subdomain}`} target="_blank" style={{ padding: '6px 12px', background: '#e0e7ff', color: '#6366f1', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', textDecoration: 'none' }}>🌐 Web</a>
                            <button onClick={() => viewClinic(clinic)} style={{ padding: '6px 12px', background: '#e0e7ff', color: '#6366f1', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Detalles</button>
                            <button onClick={() => toggleStatus(clinic.id)} style={{ padding: '6px 12px', background: clinic.status === 'active' ? '#fee2e2' : '#d1fae5', color: clinic.status === 'active' ? '#ef4444' : '#10b981', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>{clinic.status === 'active' ? 'Suspender' : 'Activar'}</button>
                            <button onClick={() => deleteClinic(clinic.id)} style={{ padding: '6px 12px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Eliminar</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '24px' }}>Historial de Pagos</h2>
              <div style={{ background: 'white', borderRadius: '12px', padding: '48px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <div style={{ fontSize: '64px', marginBottom: '16px' }}>💳</div>
                <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>Sistema de Pagos</h3>
                <p style={{ color: '#64748b' }}>Integración con Stripe pendiente de configuración</p>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '24px' }}>Analytics</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Reservas por Clínica</h3>
                  {clinics.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#94a3b8', padding: '40px' }}>Sin datos</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {clinics.slice(0, 5).map(clinic => (
                        <div key={clinic.id}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '13px' }}>
                            <span>{clinic.name}</span>
                            <span style={{ fontWeight: '600' }}>{clinic.totalBookings} reservas</span>
                          </div>
                          <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${Math.min((clinic.totalBookings / 10) * 100, 100)}%`, background: clinic.colors?.primary || '#6366f1', borderRadius: '4px' }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Clínicas por Estado</h3>
                  <div style={{ display: 'flex', gap: '16px', marginTop: '24px' }}>
                    <div style={{ flex: 1, textAlign: 'center', padding: '24px', background: '#d1fae5', borderRadius: '12px' }}>
                      <div style={{ fontSize: '36px', fontWeight: '800', color: '#10b981' }}>{activeClinics}</div>
                      <div style={{ fontSize: '14px', color: '#065f46' }}>Activas</div>
                    </div>
                    <div style={{ flex: 1, textAlign: 'center', padding: '24px', background: '#fee2e2', borderRadius: '12px' }}>
                      <div style={{ fontSize: '36px', fontWeight: '800', color: '#ef4444' }}>{clinics.filter(c => c.status === 'suspended').length}</div>
                      <div style={{ fontSize: '14px', color: '#991b1b' }}>Suspendidas</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showClinicModal && selectedClinic && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' }} onClick={() => setShowClinicModal(false)}>
          <div style={{ background: 'white', borderRadius: '16px', maxWidth: '600px', width: '100%', maxHeight: '80vh', overflow: 'auto', padding: '32px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>{selectedClinic.name}</h2>
                <p style={{ color: '#64748b', margin: '4px 0 0' }}>{selectedClinic.email}</p>
              </div>
              <button onClick={() => setShowClinicModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px' }}>
                <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>Estado</p>
                <p style={{ fontSize: '16px', fontWeight: '600', margin: '4px 0 0', color: statusColors[selectedClinic.status] }}>{selectedClinic.status === 'active' ? 'Activa' : 'Suspendida'}</p>
              </div>
              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px' }}>
                <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>Reservas</p>
                <p style={{ fontSize: '16px', fontWeight: '600', margin: '4px 0 0' }}>{selectedClinic.totalBookings}</p>
              </div>
              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px' }}>
                <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>Website</p>
                <p style={{ fontSize: '14px', fontWeight: '600', margin: '4px 0 0', color: '#6366f1' }}>/w/{selectedClinic.subdomain}</p>
              </div>
              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px' }}>
                <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>Registrado</p>
                <p style={{ fontSize: '14px', fontWeight: '600', margin: '4px 0 0' }}>{new Date(selectedClinic.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>Servicios</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
              {selectedClinic.services?.map((s, i) => (
                <div key={i} style={{ padding: '10px 14px', background: '#f8fafc', borderRadius: '8px', fontSize: '14px' }}>
                  <span>{s.icon}</span> {s.name} - {s.description}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => { toggleStatus(selectedClinic.id); setShowClinicModal(false) }} style={{ flex: 1, padding: '12px', background: selectedClinic.status === 'active' ? '#ef4444' : '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
                {selectedClinic.status === 'active' ? 'Suspender Clínica' : 'Activar Clínica'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' }} onClick={() => setShowCreateModal(false)}>
          <div style={{ background: 'white', borderRadius: '16px', maxWidth: '700px', width: '100%', maxHeight: '90vh', overflow: 'auto', padding: '32px' }} onClick={(e) => e.stopPropagation()}>
            {createdCredentials ? (
              <div>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <div style={{ fontSize: '64px', marginBottom: '16px' }}>✅</div>
                  <h2 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>¡Clínica Creada!</h2>
                  <p style={{ color: '#64748b' }}>Envía estas credenciales a tu cliente</p>
                </div>
                <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '4px' }}>Website Público</label>
                    <div style={{ padding: '12px', background: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: '500', color: '#6366f1' }}>{createdCredentials.url}</div>
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '4px' }}>Panel Admin</label>
                    <div style={{ padding: '12px', background: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: '500' }}>{createdCredentials.adminUrl}</div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '4px' }}>Email Admin</label>
                      <div style={{ padding: '12px', background: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: '500' }}>{createdCredentials.email}</div>
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '4px' }}>Contraseña</label>
                      <div style={{ padding: '12px', background: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: '500', fontFamily: 'monospace' }}>{createdCredentials.password}</div>
                    </div>
                  </div>
                </div>
                <div style={{ padding: '16px', background: '#fef3c7', borderRadius: '8px', marginBottom: '24px', fontSize: '13px', color: '#92400e' }}>
                  ⚠️ Copia estas credenciales antes de cerrar.
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={() => { setShowCreateModal(false); setCreatedCredentials(null) }} style={{ flex: 1, padding: '12px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>Crear Otra</button>
                  <button onClick={() => setShowCreateModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>Cerrar</button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                  <div>
                    <h2 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>Crear Nueva Clínica</h2>
                    <p style={{ color: '#64748b', margin: '4px 0 0' }}>Completa los datos para tu cliente</p>
                  </div>
                  <button onClick={() => setShowCreateModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>✕</button>
                </div>

                <form onSubmit={handleCreateClinic}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                    <div>
                      <label style={labelStyle}>Nombre de la clínica</label>
                      <input type="text" value={newClinic.name} onChange={(e) => setNewClinic({...newClinic, name: e.target.value})} placeholder="Ej: Clínica Dental Sonrisa" required style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Subdominio</label>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <input type="text" value={newClinic.subdomain} onChange={(e) => setNewClinic({...newClinic, subdomain: e.target.value})} placeholder="sonrisa" required style={{ ...inputStyle, flex: 1 }} />
                        <span style={{ fontSize: '13px', color: '#64748b', whiteSpace: 'nowrap' }}>.tudominio.com</span>
                      </div>
                    </div>
                    <div>
                      <label style={labelStyle}>Email del admin</label>
                      <input type="email" value={newClinic.email} onChange={(e) => setNewClinic({...newClinic, email: e.target.value})} placeholder="admin@sonrisa.com" required style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Contraseña</label>
                      <input type="text" value={newClinic.password} onChange={(e) => setNewClinic({...newClinic, password: e.target.value})} placeholder="Generada o manual" required style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Teléfono</label>
                      <input type="text" value={newClinic.phone} onChange={(e) => setNewClinic({...newClinic, phone: e.target.value})} placeholder="+57 300 123 4567" style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Dirección</label>
                      <input type="text" value={newClinic.address} onChange={(e) => setNewClinic({...newClinic, address: e.target.value})} placeholder="Calle 123, Ciudad" style={inputStyle} />
                    </div>
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <label style={labelStyle}>Color de la clínica</label>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      {COLOR_PRESETS.map((preset, idx) => (
                        <button key={idx} type="button" onClick={() => setNewClinic({...newClinic, presetIndex: idx})} style={{ width: '60px', height: '60px', border: newClinic.presetIndex === idx ? '3px solid #6366f1' : '2px solid #e2e8f0', borderRadius: '12px', cursor: 'pointer', background: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <div style={{ display: 'flex', gap: '2px' }}>
                            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: preset.primary }} />
                            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: preset.secondary }} />
                          </div>
                          <span style={{ fontSize: '10px', color: '#64748b' }}>{preset.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <label style={labelStyle}>Redes Sociales</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                      <input type="text" value={newClinic.whatsapp} onChange={(e) => setNewClinic({...newClinic, whatsapp: e.target.value})} placeholder="💬 WhatsApp" style={inputStyle} />
                      <input type="text" value={newClinic.instagram} onChange={(e) => setNewClinic({...newClinic, instagram: e.target.value})} placeholder="📸 Instagram" style={inputStyle} />
                      <input type="text" value={newClinic.facebook} onChange={(e) => setNewClinic({...newClinic, facebook: e.target.value})} placeholder="👍 Facebook" style={inputStyle} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button type="submit" style={{ flex: 1, padding: '14px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' }}>🚀 Crear Clínica</button>
                    <button type="button" onClick={() => setShowCreateModal(false)} style={{ flex: 1, padding: '14px', background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' }}>Cancelar</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '13px', color: '#374151' }
const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }
