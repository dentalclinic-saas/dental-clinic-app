const { authenticateToken } = require('../../_lib/auth')
const pool = require('../../_lib/db')

module.exports = async (req, res) => {
  authenticateToken(req, res, async () => {
    const tenantId = req.user.tenant_id

    if (req.method === 'GET') {
      try {
        const result = await pool.query(
          `SELECT design_json, theme_json, is_published, custom_css
           FROM website_design WHERE tenant_id = $1`,
          [tenantId]
        )
        res.json(result.rows[0] || { design_json: [], theme_json: {}, is_published: false })
      } catch (err) {
        res.status(500).json({ error: 'Error al cargar diseño' })
      }
    }

    else if (req.method === 'PUT') {
      try {
        const { design_json, theme_json, custom_css } = req.body
        const result = await pool.query(
          `INSERT INTO website_design (tenant_id, design_json, theme_json, custom_css, updated_at)
           VALUES ($1, $2::jsonb, $3::jsonb, $4, CURRENT_TIMESTAMP)
           ON CONFLICT (tenant_id) DO UPDATE
           SET design_json = $2::jsonb, theme_json = $3::jsonb, custom_css = $4, updated_at = CURRENT_TIMESTAMP
           RETURNING *`,
          [tenantId, JSON.stringify(design_json), JSON.stringify(theme_json), custom_css || '']
        )
        res.json(result.rows[0])
      } catch (err) {
        res.status(500).json({ error: 'Error al guardar diseño' })
      }
    }

    else if (req.method === 'POST' && req.query.publish) {
      try {
        await pool.query(
          `UPDATE website_design SET is_published = true, published_at = CURRENT_TIMESTAMP
           WHERE tenant_id = $1`,
          [tenantId]
        )
        res.json({ success: true, message: 'Sitio publicado' })
      } catch (err) {
        res.status(500).json({ error: 'Error al publicar' })
      }
    }

    else {
      res.status(405).json({ error: 'Método no permitido' })
    }
  })
}
