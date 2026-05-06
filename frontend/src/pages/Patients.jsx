import { useState, useEffect } from 'react'
import { useClinic } from '../contexts/ClinicContext'

const STORAGE_KEY = 'clinic_patients'

export default function Patients() {
  const { clinic } = useClinic()
  const [patients, setPatients] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', age: '', notes: '', status: 'Activo' })

  useEffect(() => {
    if (!clinic?.id) return
    loadPatients()
  }, [clinic?.id])

  const loadPatients = () => {
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      setPatients(all[clinic.id] || [])
    } catch {
      setPatients([])
    }
  }

  const savePatients = (list) => {
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      all[clinic.id] = list
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
      setPatients(list)
    } catch (e) {
      alert('Error al guardar')
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editing) {
      const updated = patients.map(p => p.id === editing.id ? { ...p, ...formData } : p)
      savePatients(updated)
    } else {
      savePatients([...patients, { ...formData, id: Date.now() }])
    }
    closeModal()
  }

  const handleEdit = (patient) => {
    setEditing(patient)
    setFormData({ name: patient.name, email: patient.email, phone: patient.phone, age: String(patient.age || ''), notes: patient.notes || '', status: patient.status })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    if (confirm('¿Eliminar este paciente?')) {
      savePatients(patients.filter(p => p.id !== id))
    }
  }

  const closeModal = () => {
    setShowModal(false)
    setEditing(null)
    setFormData({ name: '', email: '', phone: '', age: '', notes: '', status: 'Activo' })
  }

  if (!clinic) return <div style={{ padding: '32px', textAlign: 'center' }}>Cargando...</div>

  const c = clinic.colors || { primary: '#2563eb', secondary: '#1e40af' }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', margin: 0 }}>👤 Pacientes</h1>
          <p style={{ color: '#64748b', marginTop: '4px' }}>{patients.length} paciente{patients.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowModal(true)} style={{ padding: '10px 20px', background: c.primary, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>+ Nuevo Paciente</button>
      </div>

      {patients.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>👤</div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>Sin pacientes</h3>
          <p style={{ color: '#64748b' }}>Agrega pacientes que vienen de tus reservas web o manualmente</p>
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Nombre</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Email</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Teléfono</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Edad</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Estado</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {patients.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px', fontWeight: '500' }}>{p.name}</td>
                  <td style={{ padding: '16px', fontSize: '14px', color: '#64748b' }}>{p.email || '-'}</td>
                  <td style={{ padding: '16px', fontSize: '14px', color: '#64748b' }}>{p.phone || '-'}</td>
                  <td style={{ padding: '16px', fontSize: '14px' }}>{p.age ? `${p.age} años` : '-'}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ padding: '4px 10px', background: p.status === 'Activo' ? '#d1fae5' : '#fee2e2', color: p.status === 'Activo' ? '#065f46' : '#991b1b', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>{p.status}</span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleEdit(p)} style={{ padding: '6px 12px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Editar</button>
                      <button onClick={() => handleDelete(p.id)} style={{ padding: '6px 12px', background: '#fee2e2', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', color: '#ef4444' }}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' }} onClick={closeModal}>
          <div style={{ background: 'white', borderRadius: '16px', maxWidth: '500px', width: '100%', padding: '32px' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>{editing ? 'Editar Paciente' : 'Nuevo Paciente'}</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" placeholder="Nombre completo" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={inputStyle} />
              <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} style={inputStyle} />
              <input type="tel" placeholder="Teléfono" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} style={inputStyle} />
              <input type="number" placeholder="Edad" value={formData.age} onChange={(e) => setFormData({...formData, age: e.target.value})} style={inputStyle} />
              <textarea placeholder="Notas (opcional)" rows="2" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} style={{ ...inputStyle, resize: 'vertical' }} />
              <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} style={inputStyle}>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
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
