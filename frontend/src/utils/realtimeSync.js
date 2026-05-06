const STORAGE_KEY_CLINICS = 'all_clinics'
const STORAGE_KEY_CURRENT = 'currentClinic'
const STORAGE_KEY_BOOKINGS = 'clinic_bookings'

class RealTimeSync {
  constructor() {
    this.listeners = {}
    this.setupStorageListener()
    this.setupBroadcastChannel()
  }

  setupStorageListener() {
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY_CLINICS) {
        const data = JSON.parse(e.newValue || '[]')
        this.emit('clinicsUpdated', data)
      }
      if (e.key === STORAGE_KEY_CURRENT) {
        const data = JSON.parse(e.newValue || 'null')
        this.emit('currentClinicUpdated', data)
      }
      if (e.key === STORAGE_KEY_BOOKINGS) {
        const data = JSON.parse(e.newValue || '[]')
        this.emit('bookingsUpdated', data)
      }
    })
  }

  setupBroadcastChannel() {
    try {
      this.channel = new BroadcastChannel('clinica_definitiva_sync')
      this.channel.onmessage = (e) => {
        this.emit(e.data.type, e.data.payload)
      }
    } catch (err) {
      console.warn('BroadcastChannel not supported')
    }
  }

  broadcast(type, payload) {
    try {
      this.channel?.postMessage({ type, payload })
    } catch (err) {}
  }

  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = []
    this.listeners[event].push(callback)
    return () => {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback)
    }
  }

  emit(event, data) {
    this.listeners[event]?.forEach(cb => cb(data))
  }

  getClinics() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_CLINICS) || '[]')
    } catch {
      return []
    }
  }

  saveClinics(clinics) {
    try {
      localStorage.setItem(STORAGE_KEY_CLINICS, JSON.stringify(clinics))
      this.broadcast('clinicsUpdated', clinics)
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        alert('⚠️ Almacenamiento lleno. Intenta subir imágenes más pequeñas.')
      }
      console.error('Error saving clinics:', e)
    }
  }

  generateId() {
    return 'cl_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
  }

  generateBookingId() {
    return 'bk_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
  }

  addClinic(clinic) {
    const clinics = this.getClinics()
    if (!clinic.id) clinic.id = this.generateId()
    if (!clinic.createdAt) clinic.createdAt = new Date().toISOString()
    clinics.push(clinic)
    this.saveClinics(clinics)

    localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(clinic))
    this.broadcast('currentClinicUpdated', clinic)

    this.broadcast('clinicCreated', clinic)
    return clinic
  }

  updateClinic(id, updates) {
    const clinics = this.getClinics()
    const index = clinics.findIndex(c => String(c.id) === String(id))
    if (index === -1) return null

    clinics[index] = { ...clinics[index], ...updates, updatedAt: new Date().toISOString() }

    try {
      localStorage.setItem(STORAGE_KEY_CLINICS, JSON.stringify(clinics))
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        alert('⚠️ Error: Imagen demasiado grande. Usa imágenes menores a 2MB.')
        return null
      }
      console.error('Error updating clinic:', e)
      return null
    }

    this.broadcast('clinicsUpdated', clinics)

    const current = JSON.parse(localStorage.getItem(STORAGE_KEY_CURRENT) || 'null')
    if (current && String(current.id) === String(id)) {
      localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(clinics[index]))
      this.broadcast('currentClinicUpdated', clinics[index])
    }

    this.broadcast('clinicUpdated', clinics[index])
    return clinics[index]
  }

  getClinicById(id) {
    return this.getClinics().find(c => String(c.id) === String(id))
  }

  getClinicBySubdomain(subdomain) {
    return this.getClinics().find(c => c.subdomain === subdomain)
  }

  findClinicByAdminEmail(email) {
    return this.getClinics().find(c => c.email && c.email.toLowerCase() === email.toLowerCase())
  }

  deleteClinic(id) {
    const clinics = this.getClinics().filter(c => String(c.id) !== String(id))
    this.saveClinics(clinics)

    const bookings = this.getBookings().filter(b => String(b.clinicId) !== String(id))
    localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings))

    this.broadcast('clinicDeleted', id)
  }

  getBookings() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_BOOKINGS) || '[]')
    } catch {
      return []
    }
  }

  addBooking(booking) {
    const bookings = this.getBookings()
    const newBooking = {
      ...booking,
      id: this.generateBookingId(),
      createdAt: booking.createdAt || new Date().toISOString(),
      status: booking.status || 'pending'
    }
    bookings.push(newBooking)

    try {
      localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings))
    } catch (e) {
      console.error('Error saving booking:', e)
      return null
    }

    this.broadcast('bookingCreated', newBooking)
    this.broadcast('bookingsUpdated', bookings)
    return newBooking
  }

  updateBookingStatus(bookingId, newStatus) {
    const bookings = this.getBookings()
    const booking = bookings.find(b => b.id === bookingId)
    if (!booking) return false

    booking.status = newStatus
    booking.updatedAt = new Date().toISOString()

    localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings))
    this.broadcast('bookingUpdated', booking)
    this.broadcast('bookingsUpdated', bookings)
    return true
  }

  getBookingsByClinic(clinicId) {
    return this.getBookings()
      .filter(b => String(b.clinicId) === String(clinicId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }

  async compressImage(file, maxWidth = 800, quality = 0.8) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onerror = reject
      reader.onload = (e) => {
        const img = new Image()
        img.onerror = reject
        img.onload = () => {
          const canvas = document.createElement('canvas')
          let width = img.width
          let height = img.height

          if (width > maxWidth) {
            height = (height * maxWidth) / width
            width = maxWidth
          }

          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, width, height)
          resolve(canvas.toDataURL('image/jpeg', quality))
        }
        img.src = e.target.result
      }
      reader.readAsDataURL(file)
    })
  }

  async uploadImage(file, maxWidth = 800) {
    if (!file) return null

    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      throw new Error(`La imagen es muy grande (máx 5MB). Tu imagen: ${(file.size / 1024 / 1024).toFixed(1)}MB`)
    }

    const compressed = await this.compressImage(file, maxWidth, maxWidth <= 400 ? 0.85 : 0.75)

    const sizeKB = Math.round((compressed.length * 3) / 4 / 1024)
    if (sizeKB > 2048) {
      console.warn(`Imagen comprimida aún es grande: ${sizeKB}KB`)
    }

    return compressed
  }

  clearAll() {
    localStorage.removeItem(STORAGE_KEY_CLINICS)
    localStorage.removeItem(STORAGE_KEY_CURRENT)
    localStorage.removeItem(STORAGE_KEY_BOOKINGS)
    this.broadcast('allCleared', null)
  }
}

export const sync = new RealTimeSync()
export default sync
