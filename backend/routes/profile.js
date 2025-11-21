const express = require('express')
const router = express.Router()
const { Profile, Client } = require('../models')
const auth = require('../middleware/auth')
const multer = require('multer')
const sharp = require('sharp')

const upload = multer({ storage: multer.memoryStorage() })

// GET own profile
router.get('/', auth, async (req, res) => {
  try {
    const profile = await Profile.findOne({ where: { user_id: req.user.user_id } })
    if (!profile) return res.status(404).json({ error: 'Profile not found' })
    res.json(profile)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to fetch profile' })
  }
})

// POST/CREATE profile
router.post('/', auth, upload.single('profile_photo'), async (req, res) => {
  try {
    const {
      full_name, gender, dob, height_cm, marital_status, mother_tongue,
      caste, sub_caste, star, rasi, education_level, occupation,
      annual_income_lacs, city, state, country, about_me, partner_prefs
    } = req.body

    // Check if profile exists
    let profile = await Profile.findOne({ where: { user_id: req.user.user_id } })

    // Process photo if uploaded
    let profile_photo_url = null
    if (req.file) {
      const photoBuffer = await sharp(req.file.buffer)
        .resize(800, 600, { fit: 'cover' })
        .jpeg({ quality: 80 })
        .toBuffer()
      profile_photo_url = `data:image/jpeg;base64,${photoBuffer.toString('base64')}`
    }

    if (profile) {
      // Update existing
      await profile.update({
        full_name,
        gender,
        dob,
        height_cm,
        marital_status,
        mother_tongue,
        caste: caste || 'Boyar',
        sub_caste,
        star,
        rasi,
        education_level,
        occupation,
        annual_income_lacs,
        city,
        state,
        country,
        about_me,
        partner_prefs: partner_prefs ? JSON.parse(partner_prefs) : null,
        profile_photo_url: profile_photo_url || profile.profile_photo_url,
        is_active: true
      })
    } else {
      // Create new
      profile = await Profile.create({
        user_id: req.user.user_id,
        full_name,
        gender,
        dob,
        height_cm,
        marital_status,
        mother_tongue,
        caste: caste || 'Boyar',
        sub_caste,
        star,
        rasi,
        education_level,
        occupation,
        annual_income_lacs,
        city,
        state,
        country,
        about_me,
        partner_prefs: partner_prefs ? JSON.parse(partner_prefs) : null,
        profile_photo_url,
        is_active: true
      })
    }

    res.json({ message: 'Profile saved', profile })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to save profile: ' + e.message })
  }
})

// PUT/UPDATE profile
router.put('/', auth, upload.single('profile_photo'), async (req, res) => {
  try {
    const profile = await Profile.findOne({ where: { user_id: req.user.user_id } })
    if (!profile) return res.status(404).json({ error: 'Profile not found' })

    const updates = { ...req.body }
    if (updates.partner_prefs) updates.partner_prefs = JSON.parse(updates.partner_prefs)

    if (req.file) {
      const photoBuffer = await sharp(req.file.buffer)
        .resize(800, 600, { fit: 'cover' })
        .jpeg({ quality: 80 })
        .toBuffer()
      updates.profile_photo_url = `data:image/jpeg;base64,${photoBuffer.toString('base64')}`
    }

    await profile.update(updates)
    res.json({ message: 'Profile updated', profile })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to update profile: ' + e.message })
  }
})

// DELETE/DEACTIVATE profile
router.delete('/', auth, async (req, res) => {
  try {
    const profile = await Profile.findOne({ where: { user_id: req.user.user_id } })
    if (!profile) return res.status(404).json({ error: 'Profile not found' })

    await profile.update({ is_active: false })
    res.json({ message: 'Profile deactivated' })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to deactivate profile' })
  }
})

module.exports = router
