import { useState, useEffect } from 'react'
import axios from 'axios'
import API_URL from '../config/api'

export default function WebsiteLeads({ clinic }) {
  const [activeTab, setActiveTab] = useState('bookings')
  const [bookings, setBookings] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`${API_URL}/leads`)
      setBookings(res.data.bookings || [])
      setSubmissions(res.data.contacts || [])
    } catch (err) {
      console.error('Failed to load leads:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredBookings = filter === 'all' ? bookings : bookings.filter(b => b.status === filter.toUpperCase())
  const filteredSubmissions = filter === 'all' ? submissions : submissions.filter(s => s.status === filter.toUpperCase())

  const stats = {
    totalBookings: bookings.length,
    pendingBookings: bookings.filter(b => b.status === 'PENDING').length,
    confirmedBookings: bookings.filter(b => b.status === 'CONFIRMED').length,
    totalMessages: submissions.length,
    newMessages: submissions.filter(s => s.status === 'NEW').length
  }

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Cargando leads...</div>

  return (
    <div style={{ padding: '24px', background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', margin: '0 0 8px' }}>🌐 Leads del Sitio Web</h1>
        <p style={{ color: '#64748b', margin: 0 }}>Reservas y mensajes de visitantes de tu sitio web</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {[
          { label: 'Total Reservas', value: stats.totalBookings, color: '#3b82f6', icon: '📅' },
          { label: 'Pendientes', value: stats.pendingBookings, color: '#f59e0b', icon: '⏳' },
          { label: 'Confirmadas', value: stats.confirmedBookings, color: '#10b981', icon: '✅' },
          { label: 'Mensajes', value: stats.totalMessages, color: '#8b5cf6', icon: '💬' },
          { label: 'Nuevos', value: stats.newMessages, color: '#ef4444', icon: '🔔' }
        ].map((stat, i) => (
          <div key={i} style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>{stat.icon}</div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '500' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {[{ id: 'all', label: 'Todos' }, { id: 'pending', label: 'Pendientes' }, { id: 'new', label: 'Nuevos' }, { id: 'confirmed', label: 'Confirmados' }].map(f => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            style={{ padding: '8px 16px', background: filter === f.id ? '#2563eb' : 'white', color: filter === f.id ? 'white' : '#475569', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', cursor: 'pointer', fontWeight: filter === f.id ? '600' : '400' }}>
            {f.label}
          </button>
        ))}
        <button onClick={loadData} style={{ marginLeft: 'auto', padding: '8px 16px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', cursor: 'pointer' }}>🔄 Actualizar</button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '2px', background: 'white', borderRadius: '12px 12px 0 0', padding: '4px', borderBottom: '1px solid #e2e8f0' }}>
        {[{ id: 'bookings', label: `📅 Reservas (${bookings.length})` }, { id: 'messages', label: `💬 Mensajes (${submissions.length})` }].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{ flex: 1, padding: '12px', background: activeTab === tab.id ? '#f1f5f9' : 'transparent', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontWeight: activeTab === tab.id ? '600' : '400', color: '#334155' }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings */}
      {activeTab === 'bookings' && (
        <div style={{ background: 'white', borderRadius: '0 0 12px 12px', overflow: 'hidden' }}>
          {filteredBookings.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>📅</div>
              <p>No hay reservas {filter !== 'all' ? 'con este filtro' : 'aún'}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {filteredBookings.map((b, i) => (
                <div key={b.id} style={{ padding: '20px', borderBottom: i < filteredBookings.length - 1 ? '1px solid #f1f5f9' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0, color: '#0f172a' }}>{b.patientName}</h3>
                      <StatusBadge status={b.status} />
                    </div>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#64748b' }}>
                      <span>📧 {b.patientEmail}</span>
                      {b.patientPhone && <span>📞 {b.patientPhone}</span>}
                    </div>
                    <div style={{ marginTop: '8px', display: 'flex', gap: '16px', fontSize: '13px' }}>
                      <span style={{ color: '#3b82f6', fontWeight: '500' }}>🏥 {b.serviceName}</span>
                      <span style={{ color: '#10b981', fontWeight: '500' }}>📅 {b.preferredDate} a las {b.preferredTime}</span>
                    </div>
                    {b.message && <p style={{ marginTop: '8px', fontSize: '13px', color: '#64748b', margin: 0 }}>💬 {b.message}</p>}
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '11px', color: '#94a3b8' }}>
                    {new Date(b.createdAt).toLocaleDateString('es-ES')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Messages */}
      {activeTab === 'messages' && (
        <div style={{ background: 'white', borderRadius: '0 0 12px 12px', overflow: 'hidden' }}>
          {filteredSubmissions.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>💬</div>
              <p>No hay mensajes {filter !== 'all' ? 'con este filtro' : 'aún'}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {filteredSubmissions.map((s, i) => (
                <div key={s.id} style={{ padding: '20px', borderBottom: i < filteredSubmissions.length - 1 ? '1px solid #f1f5f9' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0, color: '#0f172a' }}>{s.name}</h3>
                      <StatusBadge status={s.status} />
                    </div>
                    <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>
                      📧 {s.email} {s.phone && `• 📞 ${s.phone}`}
                    </div>
                    {s.subject && <div style={{ fontSize: '13px', color: '#3b82f6', fontWeight: '500', marginBottom: '4px' }}>📋 {s.subject}</div>}
                    <p style={{ fontSize: '14px', color: '#334155', margin: '8px 0 0', lineHeight: '1.5' }}>{s.message}</p>
                    <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                      <a href={`mailto:${s.email}?subject=Re: ${s.subject || 'Consulta'}`}
                        style={{ padding: '6px 12px', background: '#f1f5f9', color: '#334155', borderRadius: '6px', fontSize: '12px', textDecoration: 'none', fontWeight: '500' }}>
                        ✉️ Responder por email
                      </a>
                      {s.phone && (
                        <a href={`https://wa.me/${s.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer"
                          style={{ padding: '6px 12px', background: '#dcfce7', color: '#166534', borderRadius: '6px', fontSize: '12px', textDecoration: 'none', fontWeight: '500' }}>
                          💬 WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '11px', color: '#94a3b8', marginLeft: '16px' }}>
                    {new Date(s.createdAt).toLocaleDateString('es-ES')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function StatusBadge({ status }) {
  const styles = {
    PENDING: { bg: '#fef3c7', color: '#92400e', text: 'Pendiente' },
    CONFIRMED: { bg: '#dcfce7', color: '#166534', text: 'Confirmada' },
    NEW: { bg: '#ede9fe', color: '#5b21b6', text: 'Nuevo' },
    CANCELLED: { bg: '#fee2e2', color: '#991b1b', text: 'Cancelada' }
  }
  const s = styles[status] || styles.PENDING
  return (
    <span style={{ padding: '4px 10px', background: s.bg, color: s.color, borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>{s.text}</span>
  )
}
