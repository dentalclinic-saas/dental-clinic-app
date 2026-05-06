const { authenticateToken } = require('../../_lib/auth')
const pool = require('../../_lib/db')

module.exports = async (req, res) => {
  authenticateToken(req, res, async () => {
    const { id } = req.query
    const tenantId = req.user.tenant_id

    if (!id) return res.status(400).json({ error: 'ID requerido' })

    if (req.method === 'GET') {
      try {
        const result = await pool.query(
          `SELECT * FROM patient WHERE id = $1 AND tenant_id = $2`,
          [id, tenantId]
        )
        if (result.rows.length === 0) return res.status(404).json({ error: 'Paciente no encontrado' })
        res.json(result.rows[0])
      } catch (err) {
        res.status(500).json({ error: 'Error al cargar paciente' })
      }
    }

    else if (req.method === 'PUT') {
      try {
        const { full_name, document_type, document_number, phone, birth_date, blood_type, address } = req.body

        const result = await pool.query(
          `UPDATE patient SET full_name = COALESCE($1, full_name),
                              document_type = COALESCE($2, document_type),
                              document_number = COALESCE($3, document_number),
                              phone = COALESCE($4, phone),
                              birth_date = COALESCE($5, birth_date),
                              blood_type = COALESCE($6, blood_type),
                              address = COALESCE($7, address),
                              updated_at = CURRENT_TIMESTAMP
           WHERE id = $8 AND tenant_id = $9
           RETURNING *`,
          [full_name, document_type, document_number, phone, birth_date, blood_type, address, id, tenantId]
        )

        if (result.rows.length === 0) return res.status(404).json({ error: 'Paciente no encontrado' })
        res.json(result.rows[0])
      } catch (err) {
        res.status(500).json({ error: 'Error al actualizar paciente' })
      }
    }

    else if (req.method === 'DELETE') {
      try {
        await pool.query(`DELETE FROM patient WHERE id = $1 AND tenant_id = $2`, [id, tenantId])
        res.json({ success: true })
      } catch (err) {
        res.status(500).json({ error: 'Error al eliminar paciente' })
      }
    }

    else {
      res.status(405).json({ error: 'Método no permitido' })
    }
  })
}
