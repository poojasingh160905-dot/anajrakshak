const mongoose = require('mongoose');

const advisorySchema = new mongoose.Schema(
  {
    advisoryCode: { type: String, required: true, unique: true },
    location: { type: mongoose.Schema.Types.ObjectId, ref: 'Location' },
    villageName: { type: String, required: true },
    district: { type: String, required: true },
    block: { type: String, required: true },
    state: { type: String, default: 'Madhya Pradesh' },
    crop: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop' },
    cropName: { type: String, required: true },
    cropNameHi: { type: String, required: true },
    riskPrediction: { type: mongoose.Schema.Types.ObjectId, ref: 'RiskPrediction' },
    riskLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
    riskScore: { type: Number, required: true },
    weatherSummary: {
      temperature: Number,
      humidity: Number,
      rainProbability: Number,
      expectedRainfall: Number,
      windSpeed: Number,
      source: String,
    },
    warningsEn: { type: String, required: true },
    warningsHi: { type: String, required: true },
    recommendationsEn: [{ type: String }],
    recommendationsHi: [{ type: String }],
    advisoryTextEn: { type: String, required: true },
    advisoryTextHi: { type: String, required: true },
    languageOption: { type: String, enum: ['en', 'hi', 'bilingual'], default: 'bilingual' },
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    officerName: { type: String, default: 'Agricultural Extension Officer' },
    isDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Advisory', advisorySchema, 'Advisories');
