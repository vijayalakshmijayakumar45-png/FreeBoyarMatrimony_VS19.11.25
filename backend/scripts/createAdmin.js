const mongoose = require('mongoose')
const User = require('../models/User')
require('dotenv').config()
const bcrypt = require('bcrypt')

async function run() {
  await mongoose.connect(process.env.MONGO_URI)
  const email = process.env.ADMIN_EMAIL || 'admin@example.com'
  const password = process.env.ADMIN_PASSWORD || 'adminpass'
  const username = process.env.ADMIN_NAME || 'admin'
  const existing = await User.findOne({ email })
  if (existing) {
    existing.isAdmin = true
    await existing.save()
    console.log('Promoted existing user to admin')
  } else {
    const hashed = await bcrypt.hash(password, 10)
    const u = new User({ username, email, password: hashed, isAdmin: true })
    await u.save()
    console.log('Created admin user', email)
  }
  process.exit(0)
}

run().catch(e => { console.error(e); process.exit(1) })
