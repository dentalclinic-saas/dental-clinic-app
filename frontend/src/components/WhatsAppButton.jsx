import { useState, useEffect } from 'react'

export default function WhatsAppButton({ phoneNumber, message }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 2000)
    return () => clearTimeout(timer)
  }, [])

  if (!visible || !phoneNumber) return null

  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message || 'Hola, me gustaría agendar una cita')}`

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        width: '60px',
        height: '60px',
        background: '#25d366',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 20px rgba(37, 211, 102, 0.4)',
        zIndex: 1000,
        transition: 'transform 0.3s, box-shadow 0.3s',
        textDecoration: 'none'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.1)'
        e.currentTarget.style.boxShadow = '0 6px 30px rgba(37, 211, 102, 0.6)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)'
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(37, 211, 102, 0.4)'
      }}
    >
      <span style={{ fontSize: '32px' }}>💬</span>
      <span style={{
        position: 'absolute',
        right: '70px',
        background: 'white',
        padding: '8px 16px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        fontSize: '14px',
        fontWeight: '500',
        whiteSpace: 'nowrap',
        color: '#1e293b'
      }}>
        ¿Necesitas ayuda?
      </span>
    </a>
  )
}
