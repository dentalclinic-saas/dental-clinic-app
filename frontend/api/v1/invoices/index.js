const { authenticateToken } = require('../../_lib/auth')
const pool = require('../../_lib/db')

module.exports = async (req, res) => {
  authenticateToken(req, res, async () => {
    const tenantId = req.user.tenant_id

    if (req.method === 'GET') {
      try {
        const result = await pool.query(
          `SELECT i.id, i.invoice_number, i.issue_date, i.due_date, i.status, i.total,
                  i.currency, i.type, i.notes, i.created_at,
                  p.full_name as patient_name
           FROM invoice i
           LEFT JOIN patient p ON p.id = i.patient_id
           WHERE i.tenant_id = $1
           ORDER BY i.created_at DESC`,
          [tenantId]
        )
        res.json({ invoices: result.rows })
      } catch (err) {
        res.status(500).json({ error: 'Error al cargar facturas' })
      }
    }

    else if (req.method === 'POST') {
      try {
        const { patient_id, type, notes, items } = req.body
        const client = await pool.connect()
        try {
          await client.query('BEGIN')

          const invNum = `FAC-${Date.now().toString().slice(-6)}`
          const inv = await client.query(
            `INSERT INTO invoice (tenant_id, patient_id, invoice_number, issue_date, status, total, currency, type, notes)
             VALUES ($1, $2, $3, CURRENT_DATE, 'PENDING', 0, 'COP', $4, $5)
             RETURNING *`,
            [tenantId, patient_id, invNum, type || 'particular', notes]
          )

          const invId = inv.rows[0].id
          let total = 0

          if (items) {
            for (const item of items) {
              const itemTotal = (item.quantity || 1) * (item.unit_price || 0)
              total += itemTotal
              await client.query(
                `INSERT INTO invoice_item (invoice_id, service_id, description, quantity, unit_price, total)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [invId, item.service_id, item.description, item.quantity || 1, item.unit_price, itemTotal]
              )
            }
          }

          await client.query(`UPDATE invoice SET total = $1 WHERE id = $2`, [total, invId])
          await client.query('COMMIT')

          const final = await client.query(`SELECT * FROM invoice WHERE id = $1`, [invId])
          res.status(201).json(final.rows[0])
        } catch (e) {
          await client.query('ROLLBACK')
          throw e
        } finally {
          client.release()
        }
      } catch (err) {
        res.status(500).json({ error: 'Error al crear factura' })
      }
    }

    else {
      res.status(405).json({ error: 'Método no permitido' })
    }
  })
}
