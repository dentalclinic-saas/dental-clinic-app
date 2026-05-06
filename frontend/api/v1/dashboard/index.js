const { authenticateToken } = require('../../_lib/auth')
const pool = require('../../_lib/db')

module.exports = async (req, res) => {
  authenticateToken(req, res, async () => {
    try {
      const { tenant_id } = req.user
      const tenantId = tenant_id || parseInt(req.query.tenant_id)

      const appointments = await pool.query(
        `SELECT a.id, a.appointment_date, a.start_time, a.end_time, a.status, a.reason,
                a.appointment_type, a.notes, a.created_at,
                p.full_name as patient_name, d.full_name as dentist_name
         FROM appointment a
         LEFT JOIN patient p ON p.id = a.patient_id
         LEFT JOIN dentist d ON d.id = a.dentist_id
         WHERE a.tenant_id = $1
         ORDER BY a.appointment_date DESC, a.start_time DESC
         LIMIT 50`,
        [tenantId]
      )

      const patients = await pool.query(
        `SELECT id, full_name, document_type, document_number, phone, email, status,
                created_at
         FROM patient WHERE tenant_id = $1
         ORDER BY created_at DESC LIMIT 20`,
        [tenantId]
      )

      const dentists = await pool.query(
        `SELECT id, full_name, specialties, availability_status, phone
         FROM dentist ORDER BY full_name`
      )

      const invoices = await pool.query(
        `SELECT id, invoice_number, issue_date, status, total, currency, type
         FROM invoice WHERE tenant_id = $1
         ORDER BY created_at DESC LIMIT 20`,
        [tenantId]
      )

      const stats = await pool.query(
        `SELECT
          (SELECT COUNT(*) FROM appointment WHERE tenant_id = $1) as total_appointments,
          (SELECT COUNT(*) FROM patient WHERE tenant_id = $1) as total_patients,
          (SELECT COUNT(*) FROM appointment WHERE tenant_id = $1 AND status = 'SCHEDULED') as scheduled,
          (SELECT COUNT(*) FROM invoice WHERE tenant_id = $1 AND status = 'PAID') as paid_invoices,
          (SELECT COALESCE(SUM(total), 0) FROM invoice WHERE tenant_id = $1 AND status = 'PAID') as total_revenue`,
        [tenantId]
      )

      res.json({
        appointments: appointments.rows,
        patients: patients.rows,
        dentists: dentists.rows,
        invoices: invoices.rows,
        stats: stats.rows[0]
      })
    } catch (err) {
      console.error('Dashboard error:', err)
      res.status(500).json({ error: 'Error al cargar dashboard' })
    }
  })
}
