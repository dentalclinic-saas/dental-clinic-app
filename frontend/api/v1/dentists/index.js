const { authenticateToken } = require('../../_lib/auth')
const pool = require('../../_lib/db')

module.exports = async (req, res) => {
  authenticateToken(req, res, async () => {
    if (req.method === 'GET') {
      try {
        const result = await pool.query(
          `SELECT d.id, d.full_name, d.document_type, d.document_number, d.phone,
                  d.specialties, d.availability_status, d.birth_date,
                  ui.email, ui.status as user_status
           FROM dentist d
           LEFT JOIN user_identity ui ON ui.id = d.user_id
           ORDER BY d.full_name`
        )
        res.json({ dentists: result.rows })
      } catch (err) {
        res.status(500).json({ error: 'Error al cargar dentistas' })
      }
    }

    else if (req.method === 'POST') {
      try {
        const { full_name, document_type, document_number, phone, specialties, availability_status, birth_date, email, password } = req.body

        const client = await pool.connect()
        try {
          await client.query('BEGIN')

          let userId = null
          if (email && password) {
            const { hashPassword } = require('../../_lib/auth')
            const hash = hashPassword(password || 'temp1234')

            const u = await client.query(
              `INSERT INTO user_identity (tenant_id, name, email, password_hash, status, verified)
               VALUES ($1, $2, $3, $4, 'ACTIVE', true)
               RETURNING id`,
              [req.user.tenant_id, full_name, email, hash]
            )
            userId = u.rows[0].id

            const role = await client.query(`SELECT id FROM role WHERE role_type = 'DENTIST' LIMIT 1`)
            if (role.rows.length > 0) {
              await client.query(
                `INSERT INTO user_role_assignment (role_id, user_id, is_primary)
                 VALUES ($1, $2, true)`,
                [role.rows[0].id, userId]
              )
            }
          }

          const d = await client.query(
            `INSERT INTO dentist (user_id, full_name, document_type, document_number, phone, specialties, availability_status, birth_date)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [userId, full_name, document_type, document_number, phone, specialties, availability_status || 'AVAILABLE', birth_date]
          )

          await client.query('COMMIT')
          res.status(201).json(d.rows[0])
        } catch (e) {
          await client.query('ROLLBACK')
          throw e
        } finally {
          client.release()
        }
      } catch (err) {
        res.status(500).json({ error: 'Error al crear dentista' })
      }
    }

    else if (req.method === 'PUT') {
      try {
        const { id, full_name, phone, specialties, availability_status } = req.body
        const result = await pool.query(
          `UPDATE dentist SET full_name = COALESCE($1, full_name), phone = COALESCE($2, phone),
                              specialties = COALESCE($3, specialties), availability_status = COALESCE($4, availability_status),
                              updated_at = CURRENT_TIMESTAMP
           WHERE id = $5 RETURNING *`,
          [full_name, phone, specialties, availability_status, id]
        )
        if (result.rows.length === 0) return res.status(404).json({ error: 'Dentista no encontrado' })
        res.json(result.rows[0])
      } catch (err) {
        res.status(500).json({ error: 'Error al actualizar dentista' })
      }
    }

    else {
      res.status(405).json({ error: 'Método no permitido' })
    }
  })
}
