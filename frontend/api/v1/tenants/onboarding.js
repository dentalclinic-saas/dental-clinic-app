const pool = require('../../../_lib/db')
const { hashPassword } = require('../../../_lib/auth')

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' })

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const { clinic_name, subdomain, admin_name, admin_email, admin_password, phone, address } = req.body

    if (!clinic_name || !subdomain || !admin_name || !admin_email || !admin_password) {
      await client.query('ROLLBACK')
      return res.status(400).json({ error: 'Todos los campos son requeridos' })
    }

    const existing = await client.query(
      `SELECT id FROM tenant WHERE subdomain = $1`,
      [subdomain.toLowerCase()]
    )

    if (existing.rows.length > 0) {
      await client.query('ROLLBACK')
      return res.status(409).json({ error: 'Este subdominio ya está en uso' })
    }

    const tenant = await client.query(
      `INSERT INTO tenant (subdomain, name, legal_name, email, phone, address, plan, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'BASIC', 'ACTIVE')
       RETURNING id, subdomain, name, created_at`,
      [subdomain.toLowerCase(), clinic_name, clinic_name, admin_email, phone || '', address || '']
    )

    const tenantId = tenant.rows[0].id

    await client.query(
      `INSERT INTO tenant_branding (tenant_id) VALUES ($1)`,
      [tenantId]
    )

    await client.query(
      `INSERT INTO tenant_feature (tenant_id, feature_key, enabled)
       VALUES ($1, 'appointments', true), ($1, 'patients', true), ($1, 'billing', true),
              ($1, 'reports', true), ($1, 'custom_branding', true)`,
      [tenantId]
    )

    const passwordHash = hashPassword(admin_password)

    const admin = await client.query(
      `INSERT INTO user_identity (tenant_id, name, email, password_hash, status, verified)
       VALUES ($1, $2, $3, $4, 'ACTIVE', true)
       RETURNING id, name, email`,
      [tenantId, admin_name, admin_email, passwordHash]
    )

    await client.query('COMMIT')

    res.status(201).json({
      success: true,
      message: '¡Clínica creada exitosamente!',
      tenant: tenant.rows[0],
      admin: admin.rows[0],
      login_url: `/admin/login`
    })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Onboarding error:', err)
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email ya registrado' })
    }
    res.status(500).json({ error: 'Error al crear la clínica' })
  } finally {
    client.release()
  }
}
