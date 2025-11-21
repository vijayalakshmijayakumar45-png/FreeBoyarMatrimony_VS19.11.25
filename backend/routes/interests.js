const express = require('express')
const router = express.Router()
const { Interest, Profile, Client } = require('../models')
const auth = require('../middleware/auth')
const { Op } = require('sequelize')
const { v4: uuidv4 } = require('uuid')

// POST express interest
router.post('/express', auth, async (req, res) => {
  try {
    const { receiver_id } = req.body

    if (receiver_id === req.user.user_id) {
      return res.status(400).json({ error: 'Cannot express interest in yourself' })
    }

    // Check if receiver exists
    const receiver = await Client.findOne({ where: { user_id: receiver_id } })
    if (!receiver) return res.status(404).json({ error: 'User not found' })

    // Check if interest already exists
    const existing = await Interest.findOne({
      where: {
        sender_id: req.user.user_id,
        receiver_id
      }
    })
    if (existing) return res.status(400).json({ error: 'Interest already expressed' })

    // Create interest record
    const interest = await Interest.create({
      interest_id: uuidv4(),
      sender_id: req.user.user_id,
      receiver_id,
      status: 'PENDING'
    })

    res.json({ message: 'Interest expressed', interest })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to express interest: ' + e.message })
  }
})

// GET interests received
router.get('/received', auth, async (req, res) => {
  try {
    const interests = await Interest.findAll({
      where: { receiver_id: req.user.user_id },
      include: [
        {
          association: 'Sender',
          model: Client,
          attributes: ['user_id', 'email', 'phone_number'],
          include: [
            {
              association: 'profile',
              model: Profile,
              attributes: ['full_name', 'profile_photo_url', 'caste', 'city']
            }
          ]
        }
      ],
      order: [['sent_at', 'DESC']]
    })

    res.json(interests)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to fetch interests' })
  }
})

// GET interests sent
router.get('/sent', auth, async (req, res) => {
  try {
    const interests = await Interest.findAll({
      where: { sender_id: req.user.user_id },
      include: [
        {
          association: 'Receiver',
          model: Client,
          attributes: ['user_id', 'email', 'phone_number'],
          include: [
            {
              association: 'profile',
              model: Profile,
              attributes: ['full_name', 'profile_photo_url', 'caste', 'city']
            }
          ]
        }
      ],
      order: [['sent_at', 'DESC']]
    })

    res.json(interests)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to fetch sent interests' })
  }
})

// PATCH accept/decline interest
router.patch('/:id', auth, async (req, res) => {
  try {
    const { status } = req.body // ACCEPTED or DECLINED

    if (!['ACCEPTED', 'DECLINED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' })
    }

    const interest = await Interest.findOne({
      where: {
        interest_id: req.params.id,
        receiver_id: req.user.user_id
      }
    })

    if (!interest) return res.status(404).json({ error: 'Interest not found' })

    await interest.update({
      status,
      responded_at: new Date()
    })

    res.json({ message: `Interest ${status.toLowerCase()}`, interest })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to update interest: ' + e.message })
  }
})

// DELETE interest (sender can withdraw)
router.delete('/:id', auth, async (req, res) => {
  try {
    const interest = await Interest.findOne({
      where: {
        interest_id: req.params.id,
        sender_id: req.user.user_id
      }
    })

    if (!interest) return res.status(404).json({ error: 'Interest not found' })

    await interest.destroy()
    res.json({ message: 'Interest withdrawn' })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to withdraw interest' })
  }
})

module.exports = router
