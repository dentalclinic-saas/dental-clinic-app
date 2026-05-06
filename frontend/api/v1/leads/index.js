const { authenticateToken } = require('../../_lib/auth')
const pool = require('../../_lib/db')

module.exports = async (req, res) => {
  authenticateToken(req, res, async () => {
    const tenantId = req.user.tenant_id

    try {
      const contacts = await pool.query(
        `SELECT id, name, email, phone, message, status, created_at
         FROM contact_submission
         WHERE tenant_id = $1
         ORDER BY created_at DESC`,
        [tenantId]
      )

      const bookings = await pool.query(
        `SELECT pb.id, pb.patient_name, pb.patient_email, pb.patient_phone,
                pb.preferred_date, pb.preferred_time, pb.status, pb.notes,
                pb.created_at, ds.name as service_name
         FROM public_booking pb
         LEFT JOIN dental_service ds ON ds.id = pb.service_id
         WHERE pb.tenant_id = $1
         ORDER BY pb.created_at DESC`,
        [tenantId]
      )

      const stats = {
        total_contacts: contacts.rows.length,
        new_contacts: contacts.rows.filter(c => c.status === 'NEW').length,
        total_bookings: bookings.rows.length,
        confirmed_bookings: bookings.rows.filter(b => b.status === 'CONFIRMED').length,
        pending_bookings: bookings.rows.filter(b => b.status === 'PENDING_CONFIRMATION').length
      }

      res.json({ contacts: contacts.rows, bookings: bookings.rows, stats })
    } catch (err) {
      res.status(500).json({ error: 'Error al cargar leads' })
    }
  })
}
