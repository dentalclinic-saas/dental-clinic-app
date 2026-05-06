const pool = require('../../../_lib/db')

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' })

  try {
    const { tenant_id, name, email, phone, message } = req.body

    if (!tenant_id || !name) {
      return res.status(400).json({ error: 'tenant_id y name son requeridos' })
    }

    const result = await pool.query(
      `INSERT INTO contact_submission (tenant_id, name, email, phone, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, phone, message, status, created_at`,
      [tenant_id, name, email || '', phone || '', message || '']
    )

    res.status(201).json({
      success: true,
      message: '¡Gracias por contactarnos! Te responderemos pronto.',
      submission: result.rows[0]
    })
  } catch (err) {
    console.error('Contact error:', err)
    res.status(500).json({ error: 'Error al enviar mensaje' })
  }
}
