import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useClinic } from '../contexts/ClinicContext'
import { sync } from '../utils/realtimeSync'

export default function Dashboard() {
  const { clinic } = useClinic()
  const [bookings, setBookings] = useState([])
  const [stats, setStats] = useState({ total: 0, pending: 0, confirmed: 0, cancelled: 0 })

  useEffect(() => {
    if (!clinic?.id) return
    refreshData()

    const unsub = sync.on('bookingsUpdated', () => refreshData())
    return () => unsub()
  }, [clinic?.id])

  const refreshData = () => {
    const clinicBookings = sync.getBookingsByClinic(clinic.id)
    setBookings(clinicBookings)
    setStats({
      total: clinicBookings.length,
      pending: clinicBookings.filter(b => b.status === 'pending').length,
      confirmed: clinicBookings.filter(b => b.status === 'confirmed').length,
      cancelled: clinicBookings.filter(b => b.status === 'cancelled').length
    })
  }

  if (!clinic) return <div style={{ padding: '32px', textAlign: 'center' }}>Cargando...</div>

  const c = clinic.colors || { primary: '#2563eb', secondary: '#1e40af', text: '#1e293b' }

  const statCards = [
    { label: 'Total Reservas', value: stats.total, icon: '🌐', link: '/admin/bookings', color: '#6366f1' },
    { label: 'Pendientes', value: stats.pending, icon: '⏳', link: '/admin/bookings', color: '#f59e0b' },
    { label: 'Confirmadas', value: stats.confirmed, icon: '✅', link: '/admin/bookings', color: '#10b981' },
    { label: 'Servicios', value: clinic.services?.length || 0, icon: '🦷', link: '/admin/settings', color: c.primary }
  ]

  const statusLabels = { pending: '⏳ Pendiente', confirmed: '✅ Confirmada', cancelled: '❌ Cancelada' }
  const statusColors = { pending: '#f59e0b', confirmed: '#10b981', cancelled: '#ef4444' }

  return (
    <div>
      <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', margin: 0, color: c.text }}>
            👋 Hola, {clinic.name}
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px' }}>
            Website: <a href={`/w/${clinic.subdomain}`} target="_blank" style={{ color: c.primary, textDecoration: 'none', fontWeight: '500' }}>/w/{clinic.subdomain}</a>
          </p>
        </div>
        <a href={`/w/${clinic.subdomain}`} target="_blank" style={{ padding: '10px 20px', background: c.primary, color: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: '600', textDecoration: 'none' }}>🌐 Ver Website</a>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
        {statCards.map((stat, idx) => (
          <Link key={idx} to={stat.link} style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', textDecoration: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
            <div>
              <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>{stat.label}</p>
              <p style={{ fontSize: '32px', fontWeight: '800', margin: '8px 0 0', color: stat.color }}>{stat.value}</p>
            </div>
            <div style={{ fontSize: '36px' }}>{stat.icon}</div>
          </Link>
        ))}
      </div>

      <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>📋 Reservas Recientes</h2>
        {bookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>📅</div>
            <p>No hay reservas aún</p>
            <p style={{ fontSize: '13px' }}>Los pacientes pueden agendar citas desde tu website</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {bookings.slice(0, 5).map((booking) => (
              <div key={booking.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px' }}>
                <div>
                  <p style={{ fontWeight: '600', margin: 0 }}>{booking.name}</p>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>{booking.service} • {booking.date} a las {booking.time}</p>
                </div>
                <span style={{ padding: '4px 12px', background: `${statusColors[booking.status]}20`, color: statusColors[booking.status], borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>{statusLabels[booking.status]}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
