const { authenticateToken } = require('../../_lib/auth')
const pool = require('../../_lib/db')

module.exports = async (req, res) => {
  authenticateToken(req, res, async () => {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

    if (req.method === 'OPTIONS') return res.status(200).end()

    if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' })

    try {
      const chunks = []
      for await (const chunk of req) {
        chunks.push(chunk)
      }
      const buffer = Buffer.concat(chunks)

      const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`

      res.setHeader('Content-Type', 'application/json')
      res.status(201).json({
        url: `/api/v1/media/${filename}`,
        filename,
        size: buffer.length
      })
    } catch (err) {
      res.status(500).json({ error: 'Error al subir archivo' })
    }
  })
}
