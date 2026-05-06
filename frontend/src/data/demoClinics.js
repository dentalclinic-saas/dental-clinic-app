export const demoClinics = [
  {
    id: 1,
    name: 'DentalCare Plus',
    slogan: 'Tu sonrisa es nuestra prioridad',
    logo: '🦷',
    primaryColor: '#667eea',
    secondaryColor: '#764ba2',
    accentColor: '#10b981',
    patients: [
      { id: 1, name: 'Ana García', email: 'ana@email.com', phone: '300-123-4567', age: 28, status: 'Activo' },
      { id: 2, name: 'Carlos Rodríguez', email: 'carlos@email.com', phone: '300-234-5678', age: 45, status: 'Activo' },
      { id: 3, name: 'María López', email: 'maria@email.com', phone: '300-345-6789', age: 32, status: 'Activo' }
    ],
    dentists: [
      { id: 1, name: 'Dr. Juan Pérez', specialty: 'Odontología General', license: 'OD-12345', phone: '300-111-2222', status: 'Activo' },
      { id: 2, name: 'Dra. María Gómez', specialty: 'Ortodoncia', license: 'OD-23456', phone: '300-222-3333', status: 'Activo' }
    ],
    appointments: [
      { id: 1, patient: 'Ana García', dentist: 'Dr. Pérez', date: '2026-04-17', time: '09:00', service: 'Limpieza', status: 'Confirmada' },
      { id: 2, patient: 'Carlos Rodríguez', dentist: 'Dra. Gómez', date: '2026-04-17', time: '10:30', service: 'Ortodoncia', status: 'Confirmada' }
    ],
    stats: { patients: 156, todayAppointments: 12, dentists: 8, pendingInvoices: 23 }
  },
  {
    id: 2,
    name: 'Sonrisa Perfecta',
    slogan: 'Creamos sonrisas felices',
    logo: '😊',
    primaryColor: '#ec4899',
    secondaryColor: '#f43f5e',
    accentColor: '#f59e0b',
    patients: [
      { id: 1, name: 'Laura Martínez', email: 'laura@email.com', phone: '310-456-7890', age: 22, status: 'Activo' },
      { id: 2, name: 'Pedro Sánchez', email: 'pedro@email.com', phone: '310-567-8901', age: 35, status: 'Inactivo' }
    ],
    dentists: [
      { id: 1, name: 'Dra. Ana Torres', specialty: 'Pediatría', license: 'OD-45678', phone: '310-333-4444', status: 'Activo' },
      { id: 2, name: 'Dr. Carlos Ruiz', specialty: 'Implantes', license: 'OD-34567', phone: '310-444-5555', status: 'Activo' }
    ],
    appointments: [
      { id: 1, patient: 'Laura Martínez', dentist: 'Dra. Torres', date: '2026-04-18', time: '14:00', service: 'Extracción', status: 'Pendiente' }
    ],
    stats: { patients: 89, todayAppointments: 6, dentists: 4, pendingInvoices: 11 }
  },
  {
    id: 3,
    name: 'Clínica Dental Vida',
    slogan: 'Salud bucal para toda la vida',
    logo: '💚',
    primaryColor: '#10b981',
    secondaryColor: '#059669',
    accentColor: '#3b82f6',
    patients: [
      { id: 1, name: 'Sofía Ramírez', email: 'sofia@email.com', phone: '314-789-0123', age: 41, status: 'Activo' }
    ],
    dentists: [
      { id: 1, name: 'Dr. Luis Fernández', specialty: 'Periodoncia', license: 'OD-56789', phone: '314-555-6666', status: 'Activo' }
    ],
    appointments: [
      { id: 1, patient: 'Sofía Ramírez', dentist: 'Dr. Fernández', date: '2026-04-19', time: '11:00', service: 'Blanqueamiento', status: 'Pendiente' }
    ],
    stats: { patients: 234, todayAppointments: 18, dentists: 12, pendingInvoices: 35 }
  }
]
