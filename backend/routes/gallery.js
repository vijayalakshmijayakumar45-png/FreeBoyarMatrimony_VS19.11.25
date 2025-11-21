const express = require('express')
const router = express.Router()
const multer = require('multer')
const sharp = require('sharp')
const auth = require('../middleware/auth')
const { Profile } = require('../models')

const upload = multer({ storage: multer.memoryStorage() })

// POST /api/gallery/upload - upload up to 9 images, optional watermark
router.post('/upload', auth, upload.array('images', 9), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' })
    }
    if (req.files.length > 9) {
      return res.status(400).json({ error: 'Maximum 9 images allowed' })
    }

    const profile = await Profile.findOne({ where: { user_id: req.user.user_id } })
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' })
    }

    const applyWatermark = req.body.watermark === 'true'
    const galleryPhotos = profile.gallery_photos || []

    for (const file of req.files) {
      let imageBuffer = await sharp(file.buffer)
        .resize(1200, 800, { fit: 'cover', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toBuffer()

      if (applyWatermark) {
        const watermarkSvg = `
          <svg width="200" height="50">
            <defs>
              <style>
                text { font-family: Arial; font-size: 24px; fill: white; opacity: 0.6; }
              </style>
            </defs>
            <text x="10" y="35">FreeBoyar</text>
          </svg>
        `
        const svgBuffer = Buffer.from(watermarkSvg)
        imageBuffer = await sharp(imageBuffer)
          .composite([{ input: svgBuffer, gravity: 'southeast', top: 10, left: 10 }])
          .jpeg({ quality: 80 })
          .toBuffer()
      }

      // Convert to base64 data URL (production: upload to S3/GCS with signed URLs)
      const photoUrl = `data:image/jpeg;base64,${imageBuffer.toString('base64')}`
      galleryPhotos.push({
        url: photoUrl,
        filename: file.originalname,
        watermarkApplied: applyWatermark,
        uploadedAt: new Date().toISOString()
      })
    }

    // Limit to 9 photos
    if (galleryPhotos.length > 9) {
      galleryPhotos.splice(9)
    }

    await profile.update({ gallery_photos: galleryPhotos })
    res.json({ message: 'Images uploaded', count: req.files.length, total: galleryPhotos.length })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Upload failed: ' + e.message })
  }
})

// GET /api/gallery - list gallery metadata (without image data)
router.get('/', auth, async (req, res) => {
  try {
    const profile = await Profile.findOne({ where: { user_id: req.user.user_id } })
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' })
    }

    const metadata = (profile.gallery_photos || []).map((photo, idx) => ({
      id: idx,
      filename: photo.filename,
      watermarkApplied: photo.watermarkApplied,
      uploadedAt: photo.uploadedAt
    }))

    res.json({ gallery: metadata, count: metadata.length })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to fetch gallery' })
  }
})

// GET /api/gallery/:id - serve image (owner only for now)
router.get('/:id', auth, async (req, res) => {
  try {
    const profile = await Profile.findOne({ where: { user_id: req.user.user_id } })
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' })
    }

    const idx = parseInt(req.params.id)
    const photo = profile.gallery_photos?.[idx]
    if (!photo) {
      return res.status(404).json({ error: 'Image not found' })
    }

    // If it's a data URL, send it directly; if it's an S3/GCS URL, redirect
    if (photo.url.startsWith('data:')) {
      const [header, data] = photo.url.split(',')
      const buffer = Buffer.from(data, 'base64')
      res.setHeader('Content-Type', 'image/jpeg')
      res.setHeader('Content-Length', buffer.length)
      res.send(buffer)
    } else {
      // External URL (S3/GCS) - redirect to it
      res.redirect(photo.url)
    }
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to fetch image' })
  }
})

// DELETE /api/gallery/:id - remove by index
router.delete('/:id', auth, async (req, res) => {
  try {
    const profile = await Profile.findOne({ where: { user_id: req.user.user_id } })
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' })
    }

    const idx = parseInt(req.params.id)
    if (!profile.gallery_photos?.[idx]) {
      return res.status(404).json({ error: 'Image not found' })
    }

    profile.gallery_photos.splice(idx, 1)
    await profile.save()
    res.json({ message: 'Image deleted', remaining: profile.gallery_photos.length })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to delete image: ' + e.message })
  }
})

module.exports = router
