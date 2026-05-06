const pool = require('../../../../_lib/db')
const { v4: uuidv4 } = require('uuid')

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' })

  try {
    const { tenant_id, patient_name, patient_email, patient_phone, service_id, preferred_date, preferred_time, notes } = req.body

    if (!tenant_id || !patient_name || !preferred_date || !preferred_time) {
      return res.status(400).json({ error: 'Datos incompletos' })
    }

    const token = uuidv4()

    const result = await pool.query(
      `INSERT INTO public_booking
       (tenant_id, patient_name, patient_email, patient_phone, service_id, preferred_date, preferred_time, notes, confirmation_token)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, patient_name, status, confirmation_token, created_at`,
      [tenant_id, patient_name, patient_email || '', patient_phone || '',
       service_id || null, preferred_date, preferred_time, notes || '', token]
    )

    res.status(201).json({
      success: true,
      message: '¡Reserva creada! Revisá tu email para confirmar.',
      booking: result.rows[0]
    })
  } catch (err) {
    console.error('Booking error:', err)
    res.status(500).json({ error: 'Error al crear reserva' })
  }
}
