const mongoose = require('mongoose');

const riskPredictionSchema = new mongoose.Schema(
  {
    location: { type: mongoose.Schema.Types.ObjectId, ref: 'Location' },
    crop: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop' },
    weatherRecord: { type: mongoose.Schema.Types.ObjectId, ref: 'WeatherRecord' },
    locationName: { type: String, required: true },
    cropName: { type: String, required: true },
    riskLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
    riskScore: { type: Number, required: true },
    engineUsed: { type: String, default: 'rule_based_baseline' },
    contributingFactors: [
      {
        factor: String,
        value: String,
        impact_points: Number,
        severity: String,
      },
    ],
    explanation: { type: String, required: true },
    explanationHi: { type: String, required: true },
    recommendations: [{ type: String }],
    recommendationsHi: [{ type: String }],
    disclaimer: { type: String, required: true },
    isDemo: { type: Boolean, default: true },
    scenarioName: { type: String, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RiskPrediction', riskPredictionSchema, 'RiskPredictions');
