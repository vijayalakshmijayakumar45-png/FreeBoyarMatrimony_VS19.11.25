const mongoose = require('mongoose')
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  photo: { type: Buffer },
  gallery: [{
    data: { type: Buffer },
    contentType: String,
    filename: String,
    isPublic: { type: Boolean, default: false },
    watermarkApplied: { type: Boolean, default: false },
    uploadedAt: { type: Date, default: Date.now }
  }],
  isAdmin: { type: Boolean, default: false },
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
})
module.exports = mongoose.model('User', UserSchema)
