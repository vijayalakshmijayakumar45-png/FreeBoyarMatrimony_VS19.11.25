const jwt = require('jsonwebtoken')
const { Client } = require('../models')

module.exports = async function (req, res, next) {
  const header = req.headers['authorization']
  if (!header) return res.status(401).json({ error: 'No token provided' })
  
  const parts = header.split(' ')
  if (parts.length !== 2) return res.status(401).json({ error: 'Token malformed' })
  
  const [scheme, token] = parts
  if (!/^Bearer$/i.test(scheme)) return res.status(401).json({ error: 'Invalid scheme' })
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const client = await Client.findOne({ where: { user_id: decoded.userId } })
    if (!client) return res.status(401).json({ error: 'User not found' })
    
    req.user = client
    next()
  } catch (e) {
    console.error(e)
    return res.status(401).json({ error: 'Invalid token: ' + e.message })
  }
}
