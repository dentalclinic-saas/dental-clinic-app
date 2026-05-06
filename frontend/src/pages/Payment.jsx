import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function PaymentPage({ onComplete }) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [cardData, setCardData] = useState({ number: '', expiry: '', cvc: '', name: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    localStorage.setItem('clinic_paid', 'true')
    localStorage.setItem('payment_date', new Date().toISOString())
    
    setLoading(false)
    if (onComplete) onComplete()
    navigate('/onboarding')
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        boxShadow: '0 25px 80px rgba(0,0,0,0.3)',
        maxWidth: '900px',
        width: '100%',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '48px', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '16px' }}>🦷 Plan Único</h1>
          <p style={{ fontSize: '16px', opacity: 0.9, marginBottom: '32px' }}>Todo lo que necesitas para tu clínica dental</p>
          
          <div style={{ marginBottom: '32px' }}>
            <span style={{ fontSize: '64px', fontWeight: '900' }}>$49</span>
            <span style={{ fontSize: '18px', opacity: 0.8 }}>/mes</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {['Website profesional personalizado', 'Sistema de citas online', 'WhatsApp integrado', 'Todas las redes sociales', 'Panel de administración', 'Pacientes ilimitados', 'Citas ilimitadas', 'Soporte 24/7'].map((feature, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px' }}>
                <span style={{ fontSize: '18px' }}>✓</span>
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '48px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>Pago seguro</h2>
          <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '32px' }}>Completa tu información de pago</p>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '4px', display: 'block' }}>Nombre en la tarjeta</label>
                <input type="text" placeholder="Juan Pérez" value={cardData.name} onChange={(e) => setCardData({...cardData, name: e.target.value})} required style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '4px', display: 'block' }}>Número de tarjeta</label>
                <input type="text" placeholder="4242 4242 4242 4242" value={cardData.number} onChange={(e) => setCardData({...cardData, number: e.target.value})} required maxLength="19" style={inputStyle} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '4px', display: 'block' }}>Expiración</label>
                  <input type="text" placeholder="MM/AA" value={cardData.expiry} onChange={(e) => setCardData({...cardData, expiry: e.target.value})} required maxLength="5" style={inputStyle} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '4px', display: 'block' }}>CVC</label>
                  <input type="text" placeholder="123" value={cardData.cvc} onChange={(e) => setCardData({...cardData, cvc: e.target.value})} required maxLength="4" style={inputStyle} />
                </div>
              </div>

              <div style={{ padding: '16px', background: '#f3f4f6', borderRadius: '8px', marginTop: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                  <span style={{ color: '#6b7280' }}>Subtotal</span>
                  <span>$49.00</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                  <span style={{ color: '#6b7280' }}>Total</span>
                  <span style={{ fontWeight: '700', fontSize: '18px' }}>$49.00/mes</span>
                </div>
              </div>

              <button type="submit" disabled={loading} style={{ padding: '16px', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', marginTop: '8px' }}>
                {loading ? 'Procesando pago...' : '🔒 Pagar $49 y continuar'}
              </button>

              <p style={{ fontSize: '11px', color: '#9ca3af', textAlign: 'center', marginTop: '8px' }}>
                🔒 Pago seguro encriptado. Usa 4242 4242 4242 4242 para demo.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

const inputStyle = { width: '100%', padding: '12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }
