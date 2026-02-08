const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ---------------- ITEM SCHEMA ----------------
const itemSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, required: true, trim: true, index: true },
  pricePerMonth: { type: Number, required: true, min: 0 },
  deposit: { type: Number, required: true, min: 0 },
  description: { type: String, maxlength: 1000 },
  images: [{
    type: String,
    validate: { validator: v => /^https?:\/\/.+/.test(v), message: 'Invalid image URL' }
  }],
  availability: { type: Boolean, default: true, index: true },
  city: { type: String, required: true, trim: true, index: true },
  subBranch: { type: String, trim: true },
  condition: { type: String, enum: ['new', 'good', 'refurbished'], required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Text search indexes
itemSchema.index({ name: 'text', description: 'text' });
itemSchema.index({ category: 1, city: 1, availability: 1 });

// ---------------- USER SCHEMA ----------------
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  fullname: { type: String },
  password: { type: String, required: true },
  role: { type: String, enum: ['user','vendors','admin'], default: 'user' },
  isActive: { type: Boolean, default: true }
});

// ✅ FIXED: Properly hash password before saving
userSchema.pre('save', async function(next) {
  // Only hash if password is new or modified
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Create models
const Items = mongoose.model('Item', itemSchema);
const User = mongoose.model('User', userSchema);

// Export models
module.exports = { Items, User };