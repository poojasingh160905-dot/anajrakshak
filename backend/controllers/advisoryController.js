const dataStore = require('../services/dataStore');
const { fetchLiveWeatherForLocation, buildDemoWeather } = require('../services/weatherService');
const { predictDryingRisk } = require('../services/riskEngine');

exports.listAdvisories = async (req, res) => {
  const advisories = await dataStore.listAdvisories();
  res.json({ advisories });
};

exports.generateAdvisory = async (req, res) => {
  try {
    const { locationId, cropId, weatherMode, scenario, languageOption = 'bilingual' } = req.body;
    const locations = await dataStore.listLocations();
    const crops = await dataStore.listCrops();

    const location = locations.find((l) => String(l._id) === String(locationId)) || locations[0];
    const crop = crops.find((c) => String(c._id) === String(cropId)) || crops[0];
    if (!location || !crop) {
      return res.status(400).json({ message: 'Valid location and crop are required.' });
    }

    const weather =
      weatherMode === 'demo' || scenario
        ? buildDemoWeather(location, scenario || 'moderate')
        : await fetchLiveWeatherForLocation(location);

    const prediction = await predictDryingRisk({ crop, location, weather });

    const code = `AR-${location.district.slice(0, 3).toUpperCase()}-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;

    const advisory = await dataStore.createAdvisory({
      advisoryCode: code,
      location: location._id,
      villageName: location.village,
      district: location.district,
      block: location.block,
      state: location.state,
      crop: crop._id,
      cropName: crop.name,
      cropNameHi: crop.nameHi || crop.name,
      riskLevel: prediction.riskLevel,
      riskScore: prediction.riskScore,
      weatherSummary: {
        temperature: weather.temperature,
        humidity: weather.humidity,
        rainProbability: weather.rainProbability,
        expectedRainfall: weather.expectedRainfall,
        windSpeed: weather.windSpeed,
        source: weather.source,
      },
      warningsEn: prediction.warningsEn,
      warningsHi: prediction.warningsHi,
      recommendationsEn: prediction.recommendations,
      recommendationsHi: prediction.recommendationsHi,
      advisoryTextEn: prediction.explanation,
      advisoryTextHi: prediction.explanationHi,
      languageOption,
      generatedBy: req.user?._id,
      officerName: req.user?.name || 'Agricultural Officer',
      isDemo: !weather.isLive,
    });

    res.status(201).json({ advisory, prediction, weather });
  } catch (err) {
    res.status(500).json({ message: 'Advisory generation failed.', error: err.message });
  }
};

exports.listFieldReports = async (req, res) => {
  const reports = await dataStore.listFieldReports();
  res.json({ reports });
};

exports.createFieldReport = async (req, res) => {
  try {
    const {
      locationId,
      cropId,
      observationDate,
      dryingConditionsObserved,
      rainfallAffectedDrying,
      notes,
      verificationStatus,
    } = req.body;

    const locations = await dataStore.listLocations();
    const crops = await dataStore.listCrops();
    const loc = locations.find((l) => String(l._id) === String(locationId));
    const crop = crops.find((c) => String(c._id) === String(cropId));

    if (!loc || !crop || !dryingConditionsObserved) {
      return res.status(400).json({
        message: 'Location, crop, and observed drying condition are required.',
      });
    }

    const report = await dataStore.createFieldReport({
      location: loc._id,
      locationName: `${loc.village}, ${loc.district}`,
      crop: crop._id,
      cropName: crop.name,
      observationDate: observationDate || new Date().toISOString().split('T')[0],
      dryingConditionsObserved,
      rainfallAffectedDrying: Boolean(rainfallAffectedDrying),
      notes: notes || '',
      verificationStatus: verificationStatus || 'Pending',
      reportedBy: req.user?._id,
      officerName: req.user?.name || 'Field Officer',
    });

    res.status(201).json({ report });
  } catch (err) {
    res.status(500).json({ message: 'Could not save field observation.', error: err.message });
  }
};

exports.updateFieldReport = async (req, res) => {
  const updated = await dataStore.updateFieldReport(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Field report not found.' });
  res.json({ report: updated });
};
