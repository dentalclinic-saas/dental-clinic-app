const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production'

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ error: 'Token requerido' })
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token inválido' })
    req.user = user
    next()
  })
}

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      tenant_id: user.tenant_id,
      roles: user.roles || [],
      is_super_admin: user.is_super_admin || false
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  )
}

function hashPassword(password) {
  const bcrypt = require('bcryptjs')
  return bcrypt.hashSync(password, 10)
}

function comparePassword(password, hash) {
  const bcrypt = require('bcryptjs')
  return bcrypt.compareSync(password, hash)
}

module.exports = { authenticateToken, generateToken, hashPassword, comparePassword }
