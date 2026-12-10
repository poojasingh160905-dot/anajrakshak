const express = require('express');
const router = express.Router();
const intelligenceController = require('../controllers/intelligenceController');
const { protect } = require('../middleware/auth');

router.get('/weather/scenarios', protect, intelligenceController.getWeatherScenarios);
router.get('/weather/analyze', protect, intelligenceController.analyzeWeather);
router.post('/predictions/analyze', protect, intelligenceController.analyzeRisk);
router.get('/predictions', protect, intelligenceController.listPredictions);
router.get('/predictions/ml-metrics', protect, intelligenceController.getMLMetrics);

module.exports = router;
