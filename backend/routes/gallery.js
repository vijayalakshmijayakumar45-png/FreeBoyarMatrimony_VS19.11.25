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
        // Ensure watermark is not larger than the image. For very small images (withoutEnlargement true)
        // the image may remain tiny; compute watermark size based on image dimensions.
        const meta = await sharp(imageBuffer).metadata()
        const imgW = meta.width || 0
        const imgH = meta.height || 0

        // Desired watermark width: 30% of image width, at least 20px, at most 200px
        const wmWidth = Math.max(20, Math.min(200, Math.floor(imgW * 0.3)))
        const wmHeight = Math.max(8, Math.floor(wmWidth * 0.25))

        const watermarkSvg = `
          <svg width="${wmWidth}" height="${wmHeight}" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <style>
                text { font-family: Arial, Helvetica, sans-serif; font-size: ${Math.max(10, Math.floor(wmHeight * 0.7))}px; fill: white; opacity: 0.6; }
              </style>
            </defs>
            <text x="4" y="${Math.floor(wmHeight * 0.8)}">FreeBoyar</text>
          </svg>
        `

        const svgBuffer = Buffer.from(watermarkSvg)

        // If watermark is larger than image in either dimension, skip compositing
        if (wmWidth <= imgW && wmHeight <= imgH) {
          imageBuffer = await sharp(imageBuffer)
            .composite([{ input: svgBuffer, gravity: 'southeast', top: 10, left: 10 }])
            .jpeg({ quality: 80 })
            .toBuffer()
        } else {
          // Skip watermark for extremely small images
          console.log('Gallery: skipping watermark, image too small', { imgW, imgH, wmWidth, wmHeight })
        }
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
