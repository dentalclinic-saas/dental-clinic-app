const pool = require('../../../_lib/db')

module.exports = async (req, res) => {
  const { date, dentist_id, tenant_id } = req.query

  if (!date) {
    return res.status(400).json({ error: 'Fecha requerida' })
  }

  try {
    const occupied = await pool.query(
      `SELECT start_time, end_time
       FROM appointment
       WHERE appointment_date = $1 AND status != 'CANCELLED'
       ${dentist_id ? 'AND dentist_id = $2' : ''}
       ORDER BY start_time`,
      dentist_id ? [date, dentist_id] : [date]
    )

    const allSlots = []
    let hour = 8
    while (hour < 18) {
      for (const minute of [0, 30]) {
        const slot = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
        const isOccupied = occupied.rows.some(o => {
          const start = o.start_time.toString()
          const end = o.end_time.toString()
          return slot >= start && slot < end
        })
        allSlots.push({ time: slot, available: !isOccupied })
      }
      hour++
    }

    res.json({
      date,
      slots: allSlots,
      available_count: allSlots.filter(s => s.available).length
    })
  } catch (err) {
    console.error('Availability error:', err)
    res.status(500).json({ error: 'Error al verificar disponibilidad' })
  }
}
