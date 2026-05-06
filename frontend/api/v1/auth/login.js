const { comparePassword, generateToken } = require('../../_lib/auth')
const pool = require('../../_lib/db')

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' })

  try {
    const { email, password } = req.body

    const result = await pool.query(
      `SELECT ui.id, ui.name, ui.email, ui.tenant_id, ui.password_hash, ui.status,
              array_agg(r.role_type) as roles
       FROM user_identity ui
       LEFT JOIN user_role_assignment ura ON ura.user_id = ui.id
       LEFT JOIN role r ON r.id = ura.role_id
       WHERE ui.email = $1
       GROUP BY ui.id`,
      [email]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Email o contraseña incorrectos' })
    }

    const user = result.rows[0]

    if (user.status !== 'ACTIVE') {
      return res.status(403).json({ error: 'Cuenta desactivada' })
    }

    if (!comparePassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Email o contraseña incorrectos' })
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
      tenant_id: user.tenant_id,
      roles: user.roles.filter(Boolean),
      is_super_admin: false
    })

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        tenant_id: user.tenant_id,
        roles: user.roles.filter(Boolean)
      }
    })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}
