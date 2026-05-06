import { useState, useEffect } from 'react'
import { useClinic } from '../contexts/ClinicContext'

const STORAGE_KEY = 'clinic_dentists'

export default function Dentists() {
  const { clinic } = useClinic()
  const [dentists, setDentists] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [formData, setFormData] = useState({ name: '', specialty: '', license: '', phone: '', email: '', status: 'Activo' })

  useEffect(() => {
    if (!clinic?.id) return
    loadDentists()
  }, [clinic?.id])

  const loadDentists = () => {
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      setDentists(all[clinic.id] || [])
    } catch {
      setDentists([])
    }
  }

  const saveDentists = (list) => {
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      all[clinic.id] = list
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
      setDentists(list)
    } catch (e) {
      alert('Error al guardar')
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editing) {
      const updated = dentists.map(d => d.id === editing.id ? { ...d, ...formData } : d)
      saveDentists(updated)
    } else {
      saveDentists([...dentists, { ...formData, id: Date.now() }])
    }
    closeModal()
  }

  const handleEdit = (dentist) => {
    setEditing(dentist)
    setFormData({ name: dentist.name, specialty: dentist.specialty, license: dentist.license, phone: dentist.phone, email: dentist.email || '', status: dentist.status })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    if (confirm('¿Eliminar este miembro del equipo?')) {
      saveDentists(dentists.filter(d => d.id !== id))
    }
  }

  const closeModal = () => {
    setShowModal(false)
    setEditing(null)
    setFormData({ name: '', specialty: '', license: '', phone: '', email: '', status: 'Activo' })
  }

  if (!clinic) return <div style={{ padding: '32px', textAlign: 'center' }}>Cargando...</div>

  const c = clinic.colors || { primary: '#2563eb', secondary: '#1e40af' }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', margin: 0 }}>👨‍⚕️ Equipo</h1>
          <p style={{ color: '#64748b', marginTop: '4px' }}>{dentists.length} miembro{dentists.length !== 1 ? 's' : ''} del equipo</p>
        </div>
        <button onClick={() => setShowModal(true)} style={{ padding: '10px 20px', background: c.primary, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>+ Agregar</button>
      </div>

      {dentists.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>👨‍⚕️</div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>Sin equipo aún</h3>
          <p style={{ color: '#64748b' }}>Agrega odontólogos y personal de tu clínica</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {dentists.map(d => (
            <div key={d.id} style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{ width: '48px', height: '48px', background: `${c.primary}15`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', color: c.primary }}>
                  {d.name.charAt(0).toUpperCase()}
                </div>
                <span style={{ padding: '4px 10px', background: d.status === 'Activo' ? '#d1fae5' : '#fee2e2', color: d.status === 'Activo' ? '#065f46' : '#991b1b', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>{d.status}</span>
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', margin: '0 0 4px' }}>{d.name}</h3>
              <p style={{ fontSize: '13px', color: c.primary, fontWeight: '600', margin: '0 0 8px' }}>{d.specialty}</p>
              <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '12px' }}>
                {d.license && <span>📋 {d.license}</span>}
                {d.phone && <span>📞 {d.phone}</span>}
                {d.email && <span>📧 {d.email}</span>}
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => handleEdit(d)} style={{ flex: 1, padding: '8px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}>Editar</button>
                <button onClick={() => handleDelete(d.id)} style={{ flex: 1, padding: '8px', background: '#fee2e2', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: '600', color: '#ef4444' }}>Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' }} onClick={closeModal}>
          <div style={{ background: 'white', borderRadius: '16px', maxWidth: '500px', width: '100%', padding: '32px' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>{editing ? 'Editar Miembro' : 'Nuevo Miembro'}</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" placeholder="Nombre completo" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={inputStyle} />
              <input type="text" placeholder="Especialidad" required value={formData.specialty} onChange={(e) => setFormData({...formData, specialty: e.target.value})} style={inputStyle} />
              <input type="text" placeholder="Licencia profesional" value={formData.license} onChange={(e) => setFormData({...formData, license: e.target.value})} style={inputStyle} />
              <input type="tel" placeholder="Teléfono" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} style={inputStyle} />
              <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} style={inputStyle} />
              <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} style={inputStyle}>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <button type="button" onClick={closeModal} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: c.primary, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>{editing ? 'Actualizar' : 'Agregar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }
