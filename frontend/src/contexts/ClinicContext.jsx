import { useState, useEffect, createContext, useContext } from 'react'
import { sync } from '../utils/realtimeSync'

const ClinicContext = createContext()

export const ClinicProvider = ({ children }) => {
  const [clinic, setClinic] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadClinic()

    const unsub1 = sync.on('currentClinicUpdated', (data) => {
      if (data) {
        setClinic(data)
        applyTheme(data)
      }
    })

    const unsub2 = sync.on('clinicUpdated', (data) => {
      if (data && clinic && String(data.id) === String(clinic.id)) {
        setClinic(data)
        applyTheme(data)
      }
    })

    return () => {
      unsub1()
      unsub2()
    }
  }, [clinic?.id])

  const loadClinic = () => {
    try {
      const snapshot = localStorage.getItem('auth_clinic_snapshot')
      if (snapshot) {
        const parsed = JSON.parse(snapshot)
        setClinic(parsed)
        applyTheme(parsed)
        setLoading(false)
        return
      }

      const currentClinic = localStorage.getItem('currentClinic')
      if (currentClinic) {
        const parsed = JSON.parse(currentClinic)
        setClinic(parsed)
        applyTheme(parsed)
        setLoading(false)
        return
      }
    } catch (e) {
      console.error('Error loading clinic:', e)
    }

    setLoading(false)
  }

  const setCurrentClinic = (clinicData) => {
    setClinic(clinicData)
    localStorage.setItem('auth_clinic_snapshot', JSON.stringify(clinicData))
    localStorage.setItem('currentClinic', JSON.stringify(clinicData))
    applyTheme(clinicData)
  }

  const clearClinic = () => {
    setClinic(null)
    localStorage.removeItem('auth_clinic_snapshot')
    localStorage.removeItem('currentClinic')
  }

  const applyTheme = (c) => {
    if (!c || !c.colors) return
    const root = document.documentElement
    root.style.setProperty('--primary-color', c.colors.primary || '#2563eb')
    root.style.setProperty('--secondary-color', c.colors.secondary || '#1e40af')
    root.style.setProperty('--accent-color', c.colors.accent || '#10b981')
    root.style.setProperty('--background-color', c.colors.bg || c.colors.background || '#ffffff')
    root.style.setProperty('--surface-color', c.colors.surface || '#f8fafc')
    root.style.setProperty('--text-color', c.colors.text || '#1e293b')
    root.style.setProperty('--font-family', c.fontFamily || 'Inter, sans-serif')
    root.style.setProperty('--border-radius', c.borderRadius || '12px')

    if (c.fontFamily) {
      document.body.style.fontFamily = c.fontFamily
    }
  }

  return (
    <ClinicContext.Provider value={{
      clinic,
      loading,
      setCurrentClinic,
      clearClinic,
      hasClinic: !!clinic
    }}>
      {children}
    </ClinicContext.Provider>
  )
}

export const useClinic = () => useContext(ClinicContext)
