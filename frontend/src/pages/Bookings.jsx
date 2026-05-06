import { useState, useEffect } from 'react'
import { useClinic } from '../contexts/ClinicContext'
import { sync } from '../utils/realtimeSync'

export default function Bookings() {
  const { clinic } = useClinic()
  const [bookings, setBookings] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)

  useEffect(() => {
    if (!clinic?.id) return
    refreshBookings()
    setLoading(false)

    const unsub1 = sync.on('bookingCreated', () => refreshBookings())
    const unsub2 = sync.on('bookingsUpdated', () => refreshBookings())
    return () => { unsub1(); unsub2() }
  }, [clinic?.id])

  const refreshBookings = () => {
    const all = sync.getBookingsByClinic(clinic.id)
    setBookings(all)
  }

  const updateStatus = async (bookingId, newStatus) => {
    setActionLoading(bookingId)
    try {
      const result = sync.updateBookingStatus(bookingId, newStatus)
      if (result) {
        refreshBookings()
      } else {
        alert('No se encontró la reserva. Intenta recargar la página.')
      }
    } catch (err) {
      alert('Error al actualizar: ' + err.message)
    }
    setActionLoading(null)
  }

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter)
  const statusColors = { pending: '#f59e0b', confirmed: '#10b981', cancelled: '#ef4444' }
  const statusLabels = { pending: '⏳ Pendiente', confirmed: '✅ Confirmada', cancelled: '❌ Cancelada' }

  if (loading) return <div style={{ padding: '32px', textAlign: 'center' }}>Cargando...</div>
  if (!clinic) return <div style={{ padding: '32px', textAlign: 'center' }}>Sin clínica</div>

  return (
    <div>
      <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', margin: 0 }}>🌐 Reservas Online</h1>
          <p style={{ color: '#64748b', marginTop: '4px' }}>{bookings.length} reserva{bookings.length !== 1 ? 's' : ''} de tu website</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['all', 'pending', 'confirmed', 'cancelled'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ padding: '8px 16px', background: filter === f ? 'var(--primary-color)' : 'white', color: filter === f ? 'white' : '#64748b', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', cursor: 'pointer' }}>
              {f === 'all' ? `Todas (${bookings.length})` : `${statusLabels[f]} (${bookings.filter(b => b.status === f).length})`}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>📅</div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>No hay reservas</h3>
          <p style={{ color: '#64748b' }}>Los pacientes pueden agendar citas desde <a href={`/w/${clinic?.subdomain}`} target="_blank" style={{ color: 'var(--primary-color)' }}>tu website</a></p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map((booking) => (
            <div key={booking.id || booking.createdAt} style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'grid', gridTemplateColumns: '1fr auto', gap: '16px', alignItems: 'center', borderLeft: `4px solid ${statusColors[booking.status]}` }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '18px', fontWeight: '700' }}>{booking.name}</span>
                  <span style={{ padding: '4px 12px', background: `${statusColors[booking.status]}20`, color: statusColors[booking.status], borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                    {statusLabels[booking.status]}
                  </span>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>{new Date(booking.createdAt).toLocaleString()}</span>
                  {booking.type === 'contact' && <span style={{ fontSize: '11px', padding: '2px 8px', background: '#e0e7ff', color: '#6366f1', borderRadius: '12px' }}>💬 Mensaje</span>}
                </div>
                <div style={{ display: 'flex', gap: '24px', fontSize: '14px', color: '#64748b', flexWrap: 'wrap' }}>
                  <span>📧 {booking.email}</span>
                  {booking.phone && <span>📞 {booking.phone}</span>}
                </div>
                <div style={{ display: 'flex', gap: '24px', fontSize: '14px', color: '#64748b', marginTop: '4px', flexWrap: 'wrap' }}>
                  <span>🦷 {booking.service}</span>
                  <span>📅 {booking.date} a las {booking.time}</span>
                </div>
                {booking.message && <p style={{ marginTop: '8px', fontSize: '13px', color: '#94a3b8', fontStyle: 'italic', background: '#f8fafc', padding: '8px 12px', borderRadius: '6px' }}>"{booking.message}"</p>}
              </div>
              <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
                {booking.status === 'pending' && (
                  <>
                    <button onClick={() => updateStatus(booking.id, 'confirmed')} disabled={actionLoading === booking.id} style={{ padding: '8px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontSize: '13px', cursor: actionLoading === booking.id ? 'not-allowed' : 'pointer', fontWeight: '600', opacity: actionLoading === booking.id ? 0.6 : 1 }}>
                      {actionLoading === booking.id ? '⏳...' : '✓ Confirmar'}
                    </button>
                    <button onClick={() => updateStatus(booking.id, 'cancelled')} disabled={actionLoading === booking.id} style={{ padding: '8px 16px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', fontSize: '13px', cursor: actionLoading === booking.id ? 'not-allowed' : 'pointer', fontWeight: '600', opacity: actionLoading === booking.id ? 0.6 : 1 }}>
                      {actionLoading === booking.id ? '⏳...' : '✕ Cancelar'}
                    </button>
                  </>
                )}
                {booking.status === 'confirmed' && (
                  <button onClick={() => updateStatus(booking.id, 'cancelled')} disabled={actionLoading === booking.id} style={{ padding: '8px 16px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', fontSize: '13px', cursor: actionLoading === booking.id ? 'not-allowed' : 'pointer', fontWeight: '600', opacity: actionLoading === booking.id ? 0.6 : 1 }}>
                    {actionLoading === booking.id ? '⏳...' : '✕ Cancelar'}
                  </button>
                )}
                {booking.status === 'cancelled' && (
                  <button onClick={() => updateStatus(booking.id, 'pending')} disabled={actionLoading === booking.id} style={{ padding: '8px 16px', background: '#f59e0b', color: 'white', border: 'none', borderRadius: '6px', fontSize: '13px', cursor: actionLoading === booking.id ? 'not-allowed' : 'pointer', fontWeight: '600', opacity: actionLoading === booking.id ? 0.6 : 1 }}>
                    {actionLoading === booking.id ? '⏳...' : '↩ Restaurar'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
