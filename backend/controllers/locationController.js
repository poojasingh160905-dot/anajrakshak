const dataStore = require('../services/dataStore');
const { fetchLiveWeatherForLocation } = require('../services/weatherService');

exports.listLocations = async (req, res) => {
  const { state, district, block } = req.query;
  const locations = await dataStore.listLocations({ state, district, block });
  const weatherRecords = await dataStore.listWeatherRecords();
  const predictions = await dataStore.listPredictions();

  const enriched = locations.map((loc) => {
    const locId = String(loc._id);
    const latestWeather = weatherRecords.find((w) => String(w.location) === locId) || null;
    const latestPrediction = predictions.find((p) => String(p.location) === locId) || null;
    return {
      ...loc,
      latestWeather,
      latestPrediction,
    };
  });

  res.json({ locations: enriched });
};

exports.createLocation = async (req, res) => {
  const { state, district, block, village, latitude, longitude, isDemo, notes } = req.body;
  if (!state || !district || !block || !village || latitude === undefined || longitude === undefined) {
    return res.status(400).json({
      message: 'State, district, block, village, latitude, and longitude are required.',
    });
  }
  const location = await dataStore.createLocation({
    state,
    district,
    block,
    village,
    latitude: Number(latitude),
    longitude: Number(longitude),
    isDemo: Boolean(isDemo),
    notes: notes || '',
  });
  res.status(201).json({ location });
};

exports.updateLocation = async (req, res) => {
  const updated = await dataStore.updateLocation(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Location not found.' });
  res.json({ location: updated });
};

exports.deleteLocation = async (req, res) => {
  const deleted = await dataStore.deleteLocation(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Location not found.' });
  res.json({ message: 'Location deleted.' });
};

exports.getLocationWeather = async (req, res) => {
  const loc = await dataStore.getLocationById(req.params.id);
  if (!loc) return res.status(404).json({ message: 'Location not found.' });

  const { mode, scenario } = req.query;
  const forceDemo = mode === 'demo' || Boolean(scenario);
  const weather = await fetchLiveWeatherForLocation(loc, { forceDemo, scenario });

  await dataStore.saveWeatherRecord({
    location: loc._id,
    locationName: weather.locationName,
    temperature: weather.temperature,
    humidity: weather.humidity,
    rainProbability: weather.rainProbability,
    expectedRainfall: weather.expectedRainfall,
    windSpeed: weather.windSpeed,
    conditionSummary: weather.conditionSummary,
    forecast: weather.forecast,
    source: weather.source,
    scenarioTag: weather.scenarioTag,
  });

  res.json({ location: loc, weather });
};
