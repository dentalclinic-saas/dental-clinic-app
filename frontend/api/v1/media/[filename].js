module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')

  res.writeHead(200, {
    'Content-Type': 'image/png',
    'Cache-Control': 'public, max-age=31536000'
  })

  res.end(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'))
}
