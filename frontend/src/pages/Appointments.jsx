import { useState, useEffect } from 'react'
import { useClinic } from '../contexts/ClinicContext'

const STORAGE_KEY = 'clinic_appointments'

export default function Appointments() {
  const { clinic } = useClinic()
  const [appointments, setAppointments] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('all')
  const [formData, setFormData] = useState({ patient: '', dentist: '', date: '', time: '', service: '', notes: '', status: 'Pendiente' })

  useEffect(() => {
    if (!clinic?.id) return
    loadAppointments()
  }, [clinic?.id])

  const loadAppointments = () => {
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      setAppointments((all[clinic.id] || []).sort((a, b) => new Date(b.date + 'T' + b.time) - new Date(a.date + 'T' + a.time)))
    } catch {
      setAppointments([])
    }
  }

  const saveAppointments = (list) => {
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      all[clinic.id] = list
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
      setAppointments(list.sort((a, b) => new Date(b.date + 'T' + b.time) - new Date(a.date + 'T' + a.time)))
    } catch (e) {
      alert('Error al guardar')
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editing) {
      const updated = appointments.map(a => a.id === editing.id ? { ...a, ...formData } : a)
      saveAppointments(updated)
    } else {
      saveAppointments([...appointments, { ...formData, id: Date.now() }])
    }
    closeModal()
  }

  const handleEdit = (apt) => {
    setEditing(apt)
    setFormData({ patient: apt.patient, dentist: apt.dentist, date: apt.date, time: apt.time, service: apt.service, notes: apt.notes || '', status: apt.status })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    if (confirm('¿Eliminar esta cita?')) {
      saveAppointments(appointments.filter(a => a.id !== id))
    }
  }

  const updateStatus = (id, newStatus) => {
    const updated = appointments.map(a => a.id === id ? { ...a, status: newStatus } : a)
    saveAppointments(updated)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditing(null)
    setFormData({ patient: '', dentist: '', date: '', time: '', service: '', notes: '', status: 'Pendiente' })
  }

  if (!clinic) return <div style={{ padding: '32px', textAlign: 'center' }}>Cargando...</div>

  const c = clinic.colors || { primary: '#2563eb', secondary: '#1e40af' }
  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter)

  const statusColors = { Pendiente: '#f59e0b', Confirmada: '#10b981', Cancelada: '#ef4444', Completada: '#6366f1' }
  const statusLabels = { Pendiente: '⏳ Pendiente', Confirmada: '✅ Confirmada', Cancelada: '❌ Cancelada', Completada: '✔️ Completada' }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', margin: 0 }}>📅 Citas</h1>
          <p style={{ color: '#64748b', marginTop: '4px' }}>{appointments.length} cita{appointments.length !== 1 ? 's' : ''} agendada{appointments.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowModal(true)} style={{ padding: '10px 20px', background: c.primary, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>+ Nueva Cita</button>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {['all', 'Pendiente', 'Confirmada', 'Cancelada', 'Completada'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: '8px 16px', background: filter === f ? c.primary : 'white', color: filter === f ? 'white' : '#64748b', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', cursor: 'pointer' }}>
            {f === 'all' ? `Todas (${appointments.length})` : `${statusLabels[f]} (${appointments.filter(a => a.status === f).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>📅</div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>Sin citas</h3>
          <p style={{ color: '#64748b' }}>Crea una cita manualmente o espera reservas del website</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map(apt => (
            <div key={apt.id} style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: `4px solid ${statusColors[apt.status] || '#e2e8f0'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: '700', margin: '0 0 4px' }}>{apt.patient}</h3>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>{apt.service} con {apt.dentist}</p>
                </div>
                <span style={{ padding: '4px 12px', background: `${statusColors[apt.status] || '#e2e8f0'}20`, color: statusColors[apt.status] || '#64748b', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>{statusLabels[apt.status]}</span>
              </div>
              <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>
                <span>📅 {apt.date}</span>
                <span>🕐 {apt.time}</span>
              </div>
              {apt.notes && <p style={{ fontSize: '13px', color: '#94a3b8', background: '#f8fafc', padding: '8px 12px', borderRadius: '6px', margin: '0 0 12px' }}>{apt.notes}</p>}
              <div style={{ display: 'flex', gap: '8px' }}>
                {apt.status === 'Pendiente' && (
                  <>
                    <button onClick={() => updateStatus(apt.id, 'Confirmada')} style={{ padding: '6px 14px', background: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}>✓ Confirmar</button>
                    <button onClick={() => updateStatus(apt.id, 'Cancelada')} style={{ padding: '6px 14px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}>✕ Cancelar</button>
                  </>
                )}
                {apt.status === 'Confirmada' && (
                  <button onClick={() => updateStatus(apt.id, 'Completada')} style={{ padding: '6px 14px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}>✔️ Completar</button>
                )}
                <button onClick={() => handleEdit(apt)} style={{ padding: '6px 14px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Editar</button>
                <button onClick={() => handleDelete(apt.id)} style={{ padding: '6px 14px', background: '#fee2e2', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', color: '#ef4444' }}>Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' }} onClick={closeModal}>
          <div style={{ background: 'white', borderRadius: '16px', maxWidth: '500px', width: '100%', maxHeight: '90vh', overflow: 'auto', padding: '32px' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>{editing ? 'Editar Cita' : 'Nueva Cita'}</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" placeholder="Nombre del paciente" required value={formData.patient} onChange={(e) => setFormData({...formData, patient: e.target.value})} style={inputStyle} />
              <input type="text" placeholder="Odontólogo" required value={formData.dentist} onChange={(e) => setFormData({...formData, dentist: e.target.value})} style={inputStyle} />
              <input type="text" placeholder="Servicio" required value={formData.service} onChange={(e) => setFormData({...formData, service: e.target.value})} style={inputStyle} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <input type="date" required value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} style={inputStyle} />
                <input type="time" required value={formData.time} onChange={(e) => setFormData({...formData, time: e.target.value})} style={inputStyle} />
              </div>
              <textarea placeholder="Notas (opcional)" rows="2" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} style={{ ...inputStyle, resize: 'vertical' }} />
              <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} style={inputStyle}>
                <option value="Pendiente">Pendiente</option>
                <option value="Confirmada">Confirmada</option>
                <option value="Cancelada">Cancelada</option>
                <option value="Completada">Completada</option>
              </select>
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <button type="button" onClick={closeModal} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: c.primary, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>{editing ? 'Actualizar' : 'Crear'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }
