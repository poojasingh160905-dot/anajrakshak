const mongoose = require('mongoose');

const alertHistorySchema = new mongoose.Schema(
  {
    location: { type: mongoose.Schema.Types.ObjectId, ref: 'Location' },
    locationName: { type: String, required: true },
    cropName: { type: String, required: true },
    severity: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
    titleEn: { type: String, required: true },
    titleHi: { type: String, required: true },
    messageEn: { type: String, required: true },
    messageHi: { type: String, required: true },
    source: { type: String, default: 'demonstration' },
    acknowledged: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AlertHistory', alertHistorySchema, 'AlertHistory');
