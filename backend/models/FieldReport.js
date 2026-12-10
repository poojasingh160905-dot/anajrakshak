const mongoose = require('mongoose');

const fieldReportSchema = new mongoose.Schema(
  {
    location: { type: mongoose.Schema.Types.ObjectId, ref: 'Location' },
    locationName: { type: String, required: true },
    crop: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop' },
    cropName: { type: String, required: true },
    observationDate: { type: Date, required: true },
    dryingConditionsObserved: {
      type: String,
      enum: ['Favourable', 'Partially Affected', 'Unsuitable / Wet'],
      required: true,
    },
    rainfallAffectedDrying: { type: Boolean, default: false },
    notes: { type: String, default: '' },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Verified', 'Action Needed'],
      default: 'Pending',
    },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    officerName: { type: String, default: 'Field Officer' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FieldReport', fieldReportSchema, 'FieldReports');
