const { authenticateToken } = require('../../_lib/auth')
const pool = require('../../_lib/db')

module.exports = async (req, res) => {
  authenticateToken(req, res, async () => {
    const tenantId = req.user.tenant_id

    if (req.method === 'GET') {
      try {
        const { date_from, date_to, dentist_id, status } = req.query

        let query = `
          SELECT a.id, a.appointment_date, a.start_time, a.end_time, a.status,
                 a.reason, a.appointment_type, a.notes, a.created_at,
                 p.full_name as patient_name, p.phone as patient_phone,
                 d.full_name as dentist_name
          FROM appointment a
          LEFT JOIN patient p ON p.id = a.patient_id
          LEFT JOIN dentist d ON d.id = a.dentist_id
          WHERE a.tenant_id = $1`
        const params = [tenantId]

        if (date_from) { params.push(date_from); query += ` AND a.appointment_date >= $${params.length}` }
        if (date_to) { params.push(date_to); query += ` AND a.appointment_date <= $${params.length}` }
        if (dentist_id) { params.push(dentist_id); query += ` AND a.dentist_id = $${params.length}` }
        if (status) { params.push(status); query += ` AND a.status = $${params.length}` }

        query += ` ORDER BY a.appointment_date DESC, a.start_time DESC`

        const result = await pool.query(query, params)
        res.json({ appointments: result.rows })
      } catch (err) {
        res.status(500).json({ error: 'Error al cargar citas' })
      }
    }

    else if (req.method === 'POST') {
      try {
        const { patient_id, dentist_id, appointment_date, start_time, end_time, reason, appointment_type, notes } = req.body

        const result = await pool.query(
          `INSERT INTO appointment (tenant_id, patient_id, dentist_id, appointment_date, start_time, end_time, reason, appointment_type, notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           RETURNING *`,
          [tenantId, patient_id, dentist_id, appointment_date, start_time, end_time, reason, appointment_type, notes]
        )

        res.status(201).json(result.rows[0])
      } catch (err) {
        res.status(500).json({ error: 'Error al crear cita' })
      }
    }

    else {
      res.status(405).json({ error: 'Método no permitido' })
    }
  })
}
