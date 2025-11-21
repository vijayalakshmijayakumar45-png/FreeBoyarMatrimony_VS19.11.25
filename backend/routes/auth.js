const express = require('express')
const router = express.Router()
const { Client, Profile } = require('../models')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const multer = require('multer')
const sharp = require('sharp')
const { v4: uuidv4 } = require('uuid')

const upload = multer({ storage: multer.memoryStorage() })

router.post('/signup', upload.single('photo'), async (req, res) => {
  try {
    // (debug logs removed)

    const { email, password, full_name, phone_number } = req.body

    // Check if email already exists
    const existing = await Client.findOne({ where: { email } })
    if (existing) {
      console.log('SIGNUP RESP: Email already registered')
      return res.status(400).json({ error: 'Email already registered' })
    }

    if (phone_number) {
      const phoneExists = await Client.findOne({ where: { phone_number } })
      if (phoneExists) {
        console.log('SIGNUP RESP: Phone already registered')
        return res.status(400).json({ error: 'Phone already registered' })
      }
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10)

    // Create client record with UUID
    const user_id = uuidv4()
    const client = await Client.create({
      user_id,
      email,
      password_hash,
      phone_number: phone_number || null,
      is_verified: false,
      membership_plan: 'FREE'
    })

    // Process and store profile photo
    let profile_photo_url = null
    if (req.file) {
      const photoBuffer = await sharp(req.file.buffer)
        .resize(800, 600, { fit: 'cover' })
        .jpeg({ quality: 80 })
        .toBuffer()
      // Store as data URL (for now; production should use S3/GCS with signed URLs)
      profile_photo_url = `data:image/jpeg;base64,${photoBuffer.toString('base64')}`
    }

    // Create associated profile
    await Profile.create({
      user_id,
      full_name: full_name || email.split('@')[0],
      profile_photo_url,
      is_active: true
    })

    const token = jwt.sign({ userId: user_id }, process.env.JWT_SECRET, { expiresIn: '7d' })
    console.log('SIGNUP RESP: Signup successful - sending token')
    res.json({ token, userId: user_id, message: 'Signup successful' })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Signup failed: ' + e.message })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    const client = await Client.findOne({ where: { email } })
    if (!client) return res.status(401).json({ error: 'Invalid credentials' })

    const match = await bcrypt.compare(password, client.password_hash)
    if (!match) return res.status(401).json({ error: 'Invalid credentials' })

    const token = jwt.sign({ userId: client.user_id }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.json({ token, userId: client.user_id, message: 'Login successful' })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Login failed: ' + e.message })
  }
})

module.exports = router
