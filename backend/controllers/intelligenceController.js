const fs = require('fs');
const path = require('path');
const dataStore = require('../services/dataStore');
const { DEMO_SCENARIOS, fetchLiveWeatherForLocation, buildDemoWeather } = require('../services/weatherService');
const { predictDryingRisk } = require('../services/riskEngine');

exports.getWeatherScenarios = (req, res) => {
  res.json({ scenarios: Object.values(DEMO_SCENARIOS) });
};

exports.analyzeWeather = async (req, res) => {
  const { locationId, mode, scenario } = req.query;
  const locations = await dataStore.listLocations();
  const loc = locationId
    ? locations.find((l) => String(l._id) === String(locationId))
    : locations[0];

  if (!loc) return res.status(404).json({ message: 'No monitored location found.' });

  const settings = dataStore.getSettings();
  const forceDemo = mode === 'demo' || settings.weatherMode === 'demo' || Boolean(scenario);
  const weather = await fetchLiveWeatherForLocation(loc, {
    forceDemo,
    scenario: scenario || (forceDemo ? settings.defaultDemoScenario : null),
  });

  res.json({ location: loc, weather });
};

exports.analyzeRisk = async (req, res) => {
  try {
    const {
      locationId,
      cropId,
      cropName,
      weatherMode,
      scenario,
      customWeather,
      saveRecord = true,
    } = req.body;

    const locations = await dataStore.listLocations();
    const crops = await dataStore.listCrops();

    const location = locationId
      ? locations.find((l) => String(l._id) === String(locationId))
      : locations[0];

    const crop = cropId
      ? crops.find((c) => String(c._id) === String(cropId))
      : cropName
      ? crops.find((c) => c.name.toLowerCase() === String(cropName).toLowerCase())
      : crops[0];

    if (!crop) {
      return res.status(400).json({ message: 'Valid crop selection is required.' });
    }

    let weather;
    if (customWeather) {
      weather = {
        locationName: location ? `${location.village}, ${location.district}` : 'Custom Simulation',
        temperature: Number(customWeather.temperature),
        humidity: Number(customWeather.humidity),
        rainProbability: Number(customWeather.rainProbability),
        expectedRainfall: Number(customWeather.expectedRainfall || 0),
        windSpeed: Number(customWeather.windSpeed || 6),
        conditionSummary: 'Custom Parameter Simulation',
        source: 'demonstration',
        isLive: false,
        scenarioTag: 'custom',
        forecast: [],
      };
    } else if (weatherMode === 'demo' || scenario) {
      weather = buildDemoWeather(location || { village: 'Demo Village', district: 'Sehore', latitude: 23.13, longitude: 77.15 }, scenario || 'moderate');
    } else {
      weather = await fetchLiveWeatherForLocation(location || locations[0]);
    }

    const prediction = await predictDryingRisk({ crop, location, weather });

    let savedPrediction = null;
    if (saveRecord) {
      const savedWeather = await dataStore.saveWeatherRecord({
        location: location?._id,
        locationName: weather.locationName,
        temperature: weather.temperature,
        humidity: weather.humidity,
        rainProbability: weather.rainProbability,
        expectedRainfall: weather.expectedRainfall,
        windSpeed: weather.windSpeed,
        conditionSummary: weather.conditionSummary,
        forecast: weather.forecast || [],
        source: weather.source,
        scenarioTag: weather.scenarioTag || null,
      });

      savedPrediction = await dataStore.savePrediction({
        location: location?._id,
        crop: crop._id,
        weatherRecord: savedWeather._id,
        locationName: weather.locationName,
        cropName: crop.name,
        riskLevel: prediction.riskLevel,
        riskScore: prediction.riskScore,
        engineUsed: prediction.engineUsed,
        contributingFactors: prediction.contributingFactors,
        explanation: prediction.explanation,
        explanationHi: prediction.explanationHi,
        recommendations: prediction.recommendations,
        recommendationsHi: prediction.recommendationsHi,
        disclaimer: prediction.disclaimer,
        isDemo: !weather.isLive,
        scenarioName: weather.scenarioTag || null,
        createdBy: req.user?._id,
      });

      if (prediction.riskLevel === 'HIGH') {
        await dataStore.createAlert({
          location: location?._id,
          locationName: weather.locationName,
          cropName: crop.name,
          severity: 'HIGH',
          titleEn: `HIGH Drying Risk — ${weather.locationName} (${crop.name})`,
          titleHi: `उच्च फसल सुखाने जोखिम — ${weather.locationName} (${crop.nameHi})`,
          messageEn: prediction.explanation,
          messageHi: prediction.explanationHi,
          source: weather.source,
          acknowledged: false,
        });
      }
    }

    res.json({
      location,
      crop,
      weather,
      prediction: savedPrediction ? { ...prediction, _id: savedPrediction._id } : prediction,
    });
  } catch (err) {
    res.status(500).json({ message: 'Risk prediction failed.', error: err.message });
  }
};

exports.listPredictions = async (req, res) => {
  const predictions = await dataStore.listPredictions();
  res.json({ predictions });
};

exports.getMLMetrics = async (req, res) => {
  const mlUrl = process.env.ML_SERVICE_URL;
  if (mlUrl) {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 1800);
      const r = await fetch(`${mlUrl.replace(/\/$/, '')}/model-metrics`, { signal: controller.signal });
      clearTimeout(t);
      if (r.ok) {
        return res.json(await r.json());
      }
    } catch (_) {}
  }

  // Try reading local saved evaluation_metrics.json if already trained
  const metricsFile = path.join(__dirname, '..', '..', 'ml-service', 'models', 'evaluation_metrics.json');
  if (fs.existsSync(metricsFile)) {
    try {
      return res.json(JSON.parse(fs.readFileSync(metricsFile, 'utf8')));
    } catch (_) {}
  }

  return res.json({
    status: 'baseline_active',
    selected_model: 'Transparent Rule-Based Baseline (ML Service offline or not yet trained)',
    message:
      'Model evaluation metrics are displayed only after running ml-service/training/train_model.py on the test split.',
  });
};
