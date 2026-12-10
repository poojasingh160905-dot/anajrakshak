const mongoose = require('mongoose');

const weatherRecordSchema = new mongoose.Schema(
  {
    location: { type: mongoose.Schema.Types.ObjectId, ref: 'Location' },
    locationName: { type: String, required: true },
    temperature: { type: Number, required: true },
    humidity: { type: Number, required: true },
    rainProbability: { type: Number, required: true },
    expectedRainfall: { type: Number, default: 0 },
    windSpeed: { type: Number, required: true },
    conditionSummary: { type: String, default: 'Clear' },
    forecast: [
      {
        date: String,
        tempMax: Number,
        tempMin: Number,
        humidity: Number,
        rainProbability: Number,
        expectedRainfall: Number,
        windSpeed: Number,
        condition: String,
      },
    ],
    source: {
      type: String,
      enum: ['open-meteo-live', 'openweather-live', 'demonstration'],
      default: 'demonstration',
    },
    scenarioTag: { type: String, default: null },
    recordedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeatherRecord', weatherRecordSchema, 'WeatherRecords');
