const { authenticateToken } = require('../../_lib/auth')
const pool = require('../../_lib/db')

module.exports = async (req, res) => {
  authenticateToken(req, res, async () => {
    const tenantId = req.user.tenant_id

    if (req.method === 'GET') {
      try {
        const result = await pool.query(
          `SELECT id, name, category, code, base_rate, currency, duration_minutes,
                  description, status, service_type
           FROM dental_service WHERE tenant_id = $1
           ORDER BY name`,
          [tenantId]
        )
        res.json({ services: result.rows })
      } catch (err) {
        res.status(500).json({ error: 'Error al cargar servicios' })
      }
    }

    else if (req.method === 'POST') {
      try {
        const { name, category, code, base_rate, duration_minutes, description, service_type } = req.body
        const result = await pool.query(
          `INSERT INTO dental_service (tenant_id, name, category, code, base_rate, duration_minutes, description, service_type)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING *`,
          [tenantId, name, category, code, base_rate, duration_minutes, description, service_type]
        )
        res.status(201).json(result.rows[0])
      } catch (err) {
        res.status(500).json({ error: 'Error al crear servicio' })
      }
    }

    else {
      res.status(405).json({ error: 'Método no permitido' })
    }
  })
}
