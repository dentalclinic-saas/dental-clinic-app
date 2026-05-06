import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useClinic } from '../contexts/ClinicContext'

const menuItems = [
  { path: '/admin', label: 'Dashboard', icon: '📊' },
  { path: '/admin/patients', label: 'Pacientes', icon: '👤' },
  { path: '/admin/appointments', label: 'Citas', icon: '📅' },
  { path: '/admin/dentists', label: 'Odontólogos', icon: '🦷' },
  { path: '/admin/invoices', label: 'Facturas', icon: '💰' },
  { path: '/admin/bookings', label: 'Reservas Web', icon: '🌐' },
  { path: '/admin/editor', label: '🎨 Editor Visual', icon: '' },
  { path: '/admin/settings', label: 'Configuración', icon: '⚙️' }
]

export default function Layout({ children }) {
  const { user, logout, isAuthenticated } = useAuth()
  const { clinic, theme } = useClinic()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  if (!isAuthenticated || !clinic) {
    return children
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            {clinic.logo ? <img src={clinic.logo} alt="" style={{ width: '28px', height: '28px', borderRadius: '6px', objectFit: 'cover' }} /> : <span style={{ fontSize: '28px' }}>🦷</span>}
            <span>{clinic.name}</span>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <Link key={item.path} to={item.path} className={`sidebar-link ${isActive ? 'active' : ''}`}>
                <span style={{ fontSize: '18px' }}>{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div style={{ padding: '16px', marginTop: 'auto' }}>
          <a href={`/w/${clinic.subdomain}`} target="_blank" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', background: 'var(--primary-color)', color: 'white', borderRadius: '8px', textDecoration: 'none', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
            🌐 Ver Website
          </a>
          <button onClick={() => window.open('/superadmin/login', '_blank')} style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', color: '#64748b', cursor: 'pointer' }}>
            Soporte
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header style={{ background: 'white', padding: '16px 32px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div />
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ fontSize: '14px', color: '#64748b' }}>{user?.name || user?.email}</span>
            <button onClick={handleLogout} className="btn btn-secondary">Cerrar Sesión</button>
          </div>
        </header>
        <div style={{ padding: '32px' }}>{children}</div>
      </main>
    </div>
  )
}
