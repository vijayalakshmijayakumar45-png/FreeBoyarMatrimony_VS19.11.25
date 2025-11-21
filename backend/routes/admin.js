const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const { Client, Profile } = require('../models')

// Admin-only route to verify a user profile
router.post('/verify/:id', auth, async (req, res) => {
  try {
    const admin = req.user

    // Check if user is admin (can be extended to admin role table in Phase 2)
    if (admin.user_id !== process.env.ADMIN_ID && admin.email !== process.env.ADMIN_EMAIL) {
      return res.status(403).json({ error: 'Admin access required' })
    }

    const client = await Client.findOne({ where: { user_id: req.params.id } })
    if (!client) return res.status(404).json({ error: 'User not found' })

    await client.update({ is_verified: true })
    res.json({ message: 'User verified', client })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Verification failed: ' + e.message })
  }
})

module.exports = router
