const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    nameHi: { type: String, required: true, trim: true },
    season: { type: String, default: 'Rabi / Kharif' },
    suitableDryingConditions: { type: String, required: true },
    suitableDryingConditionsHi: { type: String, required: true },
    recommendedMoistureInfo: { type: String, required: true },
    moistureReference: { type: String, required: true },
    precautions: [{ type: String }],
    precautionsHi: [{ type: String }],
    riskThresholds: {
      idealTempMin: { type: Number, default: 24 },
      idealTempMax: { type: Number, default: 38 },
      maxSafeHumidity: { type: Number, default: 65 },
      rainProbCaution: { type: Number, default: 25 },
      rainProbHigh: { type: Number, default: 55 },
      minWindSpeed: { type: Number, default: 5 },
    },
    thresholdReference: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Crop', cropSchema, 'Crops');
