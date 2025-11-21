// Force reload .env to pick up latest changes (bypass Node require cache)
delete require.cache[require.resolve('dotenv')]
require('dotenv').config({ override: true })
const express = require('express')
const cors = require('cors')
const { sequelize, Client, Profile, Interest } = require('./models')

const app = express()
app.use(cors())
app.use(express.json())

// Database connection
sequelize.authenticate()
  .then(async () => {
    console.log('✓ PostgreSQL connected')
    // Sync models (creates tables if they don't exist)
    await sequelize.sync({ alter: false })
    console.log('✓ Models synced')
    
    // Start server after DB connection
    const port = process.env.PORT || 4000
    app.listen(port, () => console.log(`Server listening on ${port}`))
  })
  .catch(err => {
    console.error('✗ Database connection error:', err.message)
    process.exit(1)
  })

// Routes
const auth = require('./routes/auth')
app.use('/api/auth', auth)

const profile = require('./routes/profile')
app.use('/api/profile', profile)

const gallery = require('./routes/gallery')
app.use('/api/gallery', gallery)

const interests = require('./routes/interests')
app.use('/api/interests', interests)

const admin = require('./routes/admin')
app.use('/api/admin', admin)

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', db: 'postgresql' })
})
