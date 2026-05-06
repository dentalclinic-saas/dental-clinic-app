const { authenticateToken } = require('../../_lib/auth')
const pool = require('../../_lib/db')

module.exports = async (req, res) => {
  authenticateToken(req, res, async () => {
    const tenantId = req.user.tenant_id

    if (req.method === 'GET') {
      try {
        const { page = 1, limit = 20, search = '' } = req.query
        const offset = (parseInt(page) - 1) * parseInt(limit)

        let query = `SELECT id, full_name, document_type, document_number, phone, birth_date,
                           blood_type, address, created_at, updated_at
                     FROM patient WHERE tenant_id = $1`
        const params = [tenantId]

        if (search) {
          params.push(`%${search}%`)
          query += ` AND (full_name ILIKE $${params.length} OR document_number ILIKE $${params.length})`
        }

        query += ` ORDER BY full_name ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`
        params.push(parseInt(limit), offset)

        const result = await pool.query(query, params)

        const total = await pool.query(
          `SELECT COUNT(*) FROM patient WHERE tenant_id = $1`,
          [tenantId]
        )

        res.json({
          patients: result.rows,
          total: parseInt(total.rows[0].count),
          page: parseInt(page),
          limit: parseInt(limit)
        })
      } catch (err) {
        console.error('Get patients error:', err)
        res.status(500).json({ error: 'Error al cargar pacientes' })
      }
    }

    else if (req.method === 'POST') {
      try {
        const { full_name, document_type, document_number, phone, birth_date, blood_type, address } = req.body

        const result = await pool.query(
          `INSERT INTO patient (tenant_id, full_name, document_type, document_number, phone, birth_date, blood_type, address)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING id, full_name, document_type, document_number, phone, created_at`,
          [tenantId, full_name, document_type, document_number, phone, birth_date, blood_type, address]
        )

        res.status(201).json(result.rows[0])
      } catch (err) {
        console.error('Create patient error:', err)
        res.status(500).json({ error: 'Error al crear paciente' })
      }
    }

    else {
      res.status(405).json({ error: 'Método no permitido' })
    }
  })
}
