const pool = require('../../../_lib/db')

module.exports = async (req, res) => {
  const { subdomain } = req.query

  if (!subdomain) {
    return res.status(400).json({ error: 'Subdominio requerido' })
  }

  try {
    const tenant = await pool.query(
      `SELECT id, subdomain, name, legal_name, nit, email, phone, address, plan, status
       FROM tenant WHERE subdomain = $1 AND status = 'ACTIVE'`,
      [subdomain]
    )

    if (tenant.rows.length === 0) {
      return res.status(404).json({ error: 'Sitio no encontrado' })
    }

    const t = tenant.rows[0]

    const branding = await pool.query(
      `SELECT primary_color, secondary_color, accent_color, background_color,
              surface_color, text_color, font_family, welcome_message, footer_message
       FROM tenant_branding WHERE tenant_id = $1`,
      [t.id]
    )

    const design = await pool.query(
      `SELECT design_json, theme_json, is_published, custom_css
       FROM website_design WHERE tenant_id = $1`,
      [t.id]
    )

    const dentists = await pool.query(
      `SELECT d.full_name, d.specialties, d.availability_status, d.photo_url
       FROM dentist d
       WHERE d.availability_status = 'AVAILABLE'
       AND d.id IN (
         SELECT ura.user_id FROM user_role_assignment ura
         JOIN role r ON r.id = ura.role_id
         WHERE r.role_type = 'DENTIST' AND ura.user_id IS NOT NULL
       )
       LIMIT 10`
    )

    const services = await pool.query(
      `SELECT id, name, category, code, base_rate, currency, duration_minutes, description
       FROM dental_service
       WHERE tenant_id = $1 AND status = 'ACTIVE'
       ORDER BY name`,
      [t.id]
    )

    res.json({
      tenant: {
        ...t,
        branding: branding.rows[0] || {},
        welcome_message: branding.rows[0]?.welcome_message || `Bienvenido a ${t.name}`
      },
      design: design.rows[0] || { design_json: [], theme_json: {}, is_published: false },
      dentists: dentists.rows,
      services: services.rows
    })
  } catch (err) {
    console.error('Website error:', err)
    res.status(500).json({ error: 'Error al cargar el sitio' })
  }
}
