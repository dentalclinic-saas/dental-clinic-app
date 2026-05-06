import { useState, useEffect } from 'react'
import { useClinic } from '../contexts/ClinicContext'

const STORAGE_KEY = 'clinic_invoices'

export default function Invoices() {
  const { clinic } = useClinic()
  const [invoices, setInvoices] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({ patient: '', service: '', amount: '', status: 'Pendiente', notes: '' })

  useEffect(() => {
    if (!clinic?.id) return
    loadInvoices()
  }, [clinic?.id])

  const loadInvoices = () => {
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      setInvoices((all[clinic.id] || []).sort((a, b) => new Date(b.date) - new Date(a.date)))
    } catch {
      setInvoices([])
    }
  }

  const saveInvoices = (list) => {
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      all[clinic.id] = list
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
      setInvoices(list.sort((a, b) => new Date(b.date) - new Date(a.date)))
    } catch (e) {
      alert('Error al guardar')
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const invoiceNum = 'FAC-' + String(invoices.length + 1).padStart(3, '0')
    saveInvoices([...invoices, {
      ...formData,
      id: Date.now(),
      number: invoiceNum,
      date: new Date().toISOString().split('T')[0],
      amount: parseFloat(formData.amount)
    }])
    closeModal()
  }

  const updateStatus = (id, newStatus) => {
    const updated = invoices.map(inv => inv.id === id ? { ...inv, status: newStatus } : inv)
    saveInvoices(updated)
  }

  const handleDelete = (id) => {
    if (confirm('¿Eliminar esta factura?')) {
      saveInvoices(invoices.filter(inv => inv.id !== id))
    }
  }

  const closeModal = () => {
    setShowModal(false)
    setFormData({ patient: '', service: '', amount: '', status: 'Pendiente', notes: '' })
  }

  if (!clinic) return <div style={{ padding: '32px', textAlign: 'center' }}>Cargando...</div>

  const c = clinic.colors || { primary: '#2563eb', secondary: '#1e40af' }

  const totalPending = invoices.filter(i => i.status === 'Pendiente').reduce((sum, i) => sum + i.amount, 0)
  const totalPaid = invoices.filter(i => i.status === 'Pagada').reduce((sum, i) => sum + i.amount, 0)

  const statusColors = { Pendiente: '#f59e0b', Pagada: '#10b981', Cancelada: '#ef4444' }
  const statusLabels = { Pendiente: '⏳ Pendiente', Pagada: '✅ Pagada', Cancelada: '❌ Cancelada' }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', margin: 0 }}>💰 Facturas</h1>
          <p style={{ color: '#64748b', marginTop: '4px' }}>{invoices.length} factura{invoices.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowModal(true)} style={{ padding: '10px 20px', background: c.primary, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>+ Nueva Factura</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Facturado', value: `$${(totalPending + totalPaid).toLocaleString()}`, color: '#6366f1', bg: '#e0e7ff' },
          { label: 'Por Cobrar', value: `$${totalPending.toLocaleString()}`, color: '#f59e0b', bg: '#fef3c7' },
          { label: 'Cobrado', value: `$${totalPaid.toLocaleString()}`, color: '#10b981', bg: '#d1fae5' }
        ].map((stat, i) => (
          <div key={i} style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>{stat.label}</p>
            <p style={{ fontSize: '28px', fontWeight: '800', margin: '4px 0 0', color: stat.color }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {invoices.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>💰</div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>Sin facturas</h3>
          <p style={{ color: '#64748b' }}>Crea facturas para tus pacientes</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {invoices.map(inv => (
            <div key={inv.id} style={{ background: 'white', borderRadius: '12px', padding: '20px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '44px', height: '44px', background: `${c.primary}15`, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', color: c.primary, fontSize: '12px' }}>{inv.number}</div>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 2px' }}>{inv.patient}</h4>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>{inv.service} • {inv.date}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '18px', fontWeight: '700', color: c.text }}>${inv.amount.toLocaleString()}</span>
                <span style={{ padding: '4px 12px', background: `${statusColors[inv.status]}20`, color: statusColors[inv.status], borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>{statusLabels[inv.status]}</span>
                {inv.status === 'Pendiente' && (
                  <button onClick={() => updateStatus(inv.id, 'Pagada')} style={{ padding: '6px 14px', background: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}>✓ Marcar Pagada</button>
                )}
                <button onClick={() => handleDelete(inv.id)} style={{ padding: '6px 14px', background: '#fee2e2', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', color: '#ef4444' }}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' }} onClick={closeModal}>
          <div style={{ background: 'white', borderRadius: '16px', maxWidth: '500px', width: '100%', padding: '32px' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>Nueva Factura</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" placeholder="Nombre del paciente" required value={formData.patient} onChange={(e) => setFormData({...formData, patient: e.target.value})} style={inputStyle} />
              <input type="text" placeholder="Servicio" required value={formData.service} onChange={(e) => setFormData({...formData, service: e.target.value})} style={inputStyle} />
              <input type="number" placeholder="Monto ($)" required value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} style={inputStyle} />
              <textarea placeholder="Notas (opcional)" rows="2" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} style={{ ...inputStyle, resize: 'vertical' }} />
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <button type="button" onClick={closeModal} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: c.primary, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>Crear Factura</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }
