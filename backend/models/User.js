const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['Administrator', 'Agricultural Officer', 'Viewer'],
      default: 'Viewer',
    },
    district: { type: String, default: 'Bhopal' },
    department: { type: String, default: 'Department of Agriculture' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema, 'Users');
