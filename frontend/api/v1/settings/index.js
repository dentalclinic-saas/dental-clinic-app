const { authenticateToken } = require('../../_lib/auth')
const pool = require('../../_lib/db')

module.exports = async (req, res) => {
  authenticateToken(req, res, async () => {
    const tenantId = req.user.tenant_id

    if (req.method === 'GET') {
      try {
        const tenant = await pool.query(
          `SELECT id, subdomain, name, legal_name, nit, email, phone, address, plan, status
           FROM tenant WHERE id = $1`,
          [tenantId]
        )
        const branding = await pool.query(
          `SELECT * FROM tenant_branding WHERE tenant_id = $1`,
          [tenantId]
        )
        res.json({
          tenant: tenant.rows[0],
          branding: branding.rows[0] || {}
        })
      } catch (err) {
        res.status(500).json({ error: 'Error al cargar configuración' })
      }
    }

    else if (req.method === 'PUT') {
      try {
        const { name, phone, email, address, branding } = req.body

        await pool.query(
          `UPDATE tenant SET name = COALESCE($1, name), phone = COALESCE($2, phone),
                              email = COALESCE($3, email), address = COALESCE($4, address)
           WHERE id = $5`,
          [name, phone, email, address, tenantId]
        )

        if (branding) {
          await pool.query(
            `INSERT INTO tenant_branding (tenant_id, primary_color, secondary_color, accent_color,
              background_color, surface_color, text_color, font_family, welcome_message, footer_message)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
             ON CONFLICT (tenant_id) DO UPDATE SET
               primary_color = $2, secondary_color = $3, accent_color = $4,
               background_color = $5, surface_color = $6, text_color = $7,
               font_family = $8, welcome_message = $9, footer_message = $10`,
            [tenantId,
             branding.primary_color, branding.secondary_color, branding.accent_color,
             branding.background_color, branding.surface_color, branding.text_color,
             branding.font_family, branding.welcome_message, branding.footer_message]
          )
        }

        res.json({ success: true })
      } catch (err) {
        res.status(500).json({ error: 'Error al guardar configuración' })
      }
    }

    else if (req.method === 'POST' && req.body.action === 'change_password') {
      try {
        const { current_password, new_password } = req.body
        const { comparePassword, hashPassword } = require('../../_lib/auth')

        const user = await pool.query(
          `SELECT password_hash FROM user_identity WHERE id = $1`,
          [req.user.id]
        )

        if (!comparePassword(current_password, user.rows[0].password_hash)) {
          return res.status(401).json({ error: 'Contraseña actual incorrecta' })
        }

        await pool.query(
          `UPDATE user_identity SET password_hash = $1 WHERE id = $2`,
          [hashPassword(new_password), req.user.id]
        )

        res.json({ success: true, message: 'Contraseña actualizada' })
      } catch (err) {
        res.status(500).json({ error: 'Error al cambiar contraseña' })
      }
    }

    else {
      res.status(405).json({ error: 'Método no permitido' })
    }
  })
}
