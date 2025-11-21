// Force reload .env to pick up latest changes (bypass node require cache)
delete require.cache[require.resolve('dotenv')]
require('dotenv').config({ override: true })

const mongoose = require('mongoose')

const MONGO = process.env.MONGO_URI
if (!MONGO) {
  console.error('MONGO_URI is not set. Set it in backend/.env or use $Env:MONGO_URI in PowerShell.')
  process.exit(1)
}

console.log(`Testing MongoDB connection to: ${MONGO}`)
mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log('✓ MongoDB connected successfully')
    process.exit(0)
  })
  .catch(err => {
    console.error('✗ MongoDB connection failed:')
    console.error(err.message)
    process.exit(1)
  })
