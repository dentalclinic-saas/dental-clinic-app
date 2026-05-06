import { useNavigate } from 'react-router-dom'

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif', color: '#0f172a' }}>
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #e2e8f0' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #2563eb, #8b5cf6)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>🦷</div>
            <span style={{ fontSize: '20px', fontWeight: '800' }}>Dental<span style={{ color: '#2563eb' }}>SaaS</span></span>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={() => navigate('/admin/login')} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontWeight: '500', color: '#334155' }}>Iniciar Sesión</button>
            <button onClick={() => navigate('/onboarding')} style={{ padding: '10px 20px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontWeight: '600' }}>Crear Mi Sitio</button>
          </div>
        </div>
      </nav>

      <section style={{ paddingTop: '120px', paddingBottom: '100px', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: 'white', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 30% 50%, rgba(59,130,246,0.15) 0%, transparent 50%), radial-gradient(circle at 70% 50%, rgba(139,92,246,0.15) 0%, transparent 50%)' }} />
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 24px', position: 'relative' }}>
          <div style={{ display: 'inline-block', padding: '8px 20px', background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: '20px', fontSize: '14px', marginBottom: '24px', color: '#93c5fd' }}>Plataforma para clínicas dentales</div>
          <h1 style={{ fontSize: 'clamp(40px, 7vw, 72px)', fontWeight: '900', lineHeight: '1.05', marginBottom: '24px', letterSpacing: '-0.02em' }}>
            Tu sitio web dental<br /><span style={{ background: 'linear-gradient(135deg, #60a5fa, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>profesional en minutos</span>
          </h1>
          <p style={{ fontSize: 'clamp(16px, 2vw, 20px)', opacity: 0.7, maxWidth: '600px', margin: '0 auto 40px', lineHeight: '1.6' }}>
            Crea un sitio web profesional, recibe reservas online y gestiona tu clínica dental desde un solo lugar.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => navigate('/onboarding')} style={{ padding: '16px 32px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '12px', fontSize: '18px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 20px rgba(37,99,235,0.4)' }}>Comenzar Gratis →</button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '48px', marginTop: '64px', flexWrap: 'wrap' }}>
            {[{ num: '24/7', label: 'Disponible siempre' }, { num: '100%', label: 'Basado en la nube' }, { num: '0$', label: 'Para empezar' }].map((s, i) => (
              <div key={i}><div style={{ fontSize: '32px', fontWeight: '800' }}>{s.num}</div><div style={{ fontSize: '14px', opacity: 0.5 }}>{s.label}</div></div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '100px 24px', background: '#f8fafc' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ fontSize: 'clamp(28px, 5vw, 44px)', fontWeight: '800', marginBottom: '16px' }}>Todo lo que necesitas</h2>
            <p style={{ color: '#64748b', fontSize: '18px', maxWidth: '600px', margin: '0 auto' }}>Gestión completa para tu clínica dental</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
            {[
              { icon: '🌐', title: 'Sitio Web Profesional', desc: 'Diseña tu sitio con nuestro editor visual. Plantillas listas para usar.' },
              { icon: '📅', title: 'Reservas Online', desc: 'Tus pacientes agendan citas 24/7. Sin llamadas, sin esperas.' },
              { icon: '👥', title: 'Gestión de Pacientes', desc: 'Historial completo, citas, tratamientos y todo en un solo lugar.' },
              { icon: '💰', title: 'Facturación', desc: 'Genera facturas, registra pagos y controla tus finanzas.' },
              { icon: '📊', title: 'Reportes', desc: 'Analíticas en tiempo real de tu clínica y rendimiento.' },
              { icon: '🔒', title: 'Seguro y Privado', desc: 'Datos encriptados, backups automáticos y cumplimiento normativo.' }
            ].map((f, i) => (
              <div key={i} style={{ background: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', transition: 'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ width: '56px', height: '56px', background: '#eff6ff', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', marginBottom: '20px' }}>{f.icon}</div>
                <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>{f.title}</h3>
                <p style={{ color: '#64748b', fontSize: '15px', lineHeight: '1.6', margin: 0 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '100px 24px', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: 'white', textAlign: 'center' }}>
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <h2 style={{ fontSize: 'clamp(28px, 5vw, 44px)', fontWeight: '800', marginBottom: '16px' }}>¿Listo para digitalizar tu clínica?</h2>
          <p style={{ fontSize: '18px', opacity: 0.8, marginBottom: '32px', lineHeight: '1.6' }}>Empieza gratis hoy. Sin tarjeta de crédito, sin compromisos.</p>
          <button onClick={() => navigate('/onboarding')} style={{ padding: '16px 40px', background: 'white', color: '#2563eb', border: 'none', borderRadius: '12px', fontSize: '18px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>Comenzar Ahora →</button>
        </div>
      </section>

      <footer style={{ padding: '48px 24px 24px', background: '#0f172a', color: 'white', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '16px' }}>
          <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, #2563eb, #8b5cf6)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>🦷</div>
          <span style={{ fontSize: '18px', fontWeight: '800' }}>DentalSaaS</span>
        </div>
        <p style={{ fontSize: '14px', opacity: 0.5, marginBottom: '8px' }}>Creado por Yeremi Lopez</p>
        <p style={{ fontSize: '14px', opacity: 0.5 }}>© {new Date().getFullYear()} DentalSaaS. Todos los derechos reservados.</p>
      </footer>
    </div>
  )
}
