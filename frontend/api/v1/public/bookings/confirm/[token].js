const pool = require('../../../../../_lib/db')

module.exports = async (req, res) => {
  const { token } = req.query

  if (!token) {
    return res.status(400).json({ error: 'Token requerido' })
  }

  try {
    const booking = await pool.query(
      `SELECT id, patient_name, status, confirmation_token
       FROM public_booking
       WHERE confirmation_token = $1`,
      [token]
    )

    if (booking.rows.length === 0) {
      return res.status(404).json({ error: 'Reserva no encontrada' })
    }

    const b = booking.rows[0]

    if (b.status === 'CONFIRMED') {
      return res.json({
        success: true,
        message: '¡Esta reserva ya fue confirmada!',
        booking: b
      })
    }

    await pool.query(
      `UPDATE public_booking SET status = 'CONFIRMED', confirmed_at = CURRENT_TIMESTAMP
       WHERE confirmation_token = $1`,
      [token]
    )

    const confirmed = await pool.query(
      `SELECT id, patient_name, patient_email, preferred_date, preferred_time, status
       FROM public_booking WHERE confirmation_token = $1`,
      [token]
    )

    res.json({
      success: true,
      message: '¡Reserva confirmada exitosamente!',
      booking: confirmed.rows[0]
    })
  } catch (err) {
    console.error('Confirm error:', err)
    res.status(500).json({ error: 'Error al confirmar reserva' })
  }
}
