const dataStore = require('../services/dataStore');
const { buildDemoWeather } = require('../services/weatherService');

exports.getPublicDemoOverview = async (req, res) => {
  const locations = await dataStore.listLocations();
  const crops = await dataStore.listCrops();
  const predictions = await dataStore.listPredictions();
  const advisories = await dataStore.listAdvisories();

  const sampleLoc = locations.find((l) => l.district === 'Sehore') || locations[0];
  const scenarios = [
    {
      key: 'favourable',
      titleEn: 'Favourable Sun Drying',
      titleHi: 'अनुकूल धूप में सुखाना',
      crop: 'Wheat (Bhopal)',
      riskLevel: 'LOW',
      riskScore: 14.5,
      weather: buildDemoWeather(locations[0] || sampleLoc, 'favourable'),
      summaryEn: 'Clear sky, low humidity (38%), and steady breeze support safe open-air drying.',
      summaryHi: 'साफ आसमान, कम नमी (38%) और हल्की हवा खुले में सुखाने के लिए अनुकूल है।',
    },
    {
      key: 'moderate',
      titleEn: 'Moderate & Uncertain Humidity',
      titleHi: 'मध्यम और अनिश्चित आर्द्रता',
      crop: 'Soybean (Raisen)',
      riskLevel: 'MEDIUM',
      riskScore: 48.0,
      weather: buildDemoWeather(locations[3] || sampleLoc, 'moderate'),
      summaryEn: '65% humidity and partly cloudy skies slow evaporation; keep tarpaulins handy.',
      summaryHi: '65% नमी और आंशिक बादलों के कारण सुखाने में अधिक समय लगेगा; तिरपाल पास रखें।',
    },
    {
      key: 'high_risk',
      titleEn: 'High Rainfall & Humidity Threat',
      titleHi: 'उच्च वर्षा व आर्द्रता जोखिम',
      crop: 'Wheat (Sehore)',
      riskLevel: 'HIGH',
      riskScore: 84.5,
      weather: buildDemoWeather(sampleLoc, 'high_risk'),
      summaryEn: '82% humidity and 75% rain probability make open-air drying unsafe; shift under cover.',
      summaryHi: '82% नमी और 75% बारिश की संभावना से खुले में सुखाना असुरक्षित है; शेड में ढकें।',
    },
  ];

  res.json({
    stats: {
      monitoredVillages: locations.length,
      monitoredDistricts: new Set(locations.map((l) => l.district)).size,
      supportedCrops: crops.length,
      totalAdvisories: advisories.length,
      highRiskCount: predictions.filter((p) => p.riskLevel === 'HIGH').length,
      mediumRiskCount: predictions.filter((p) => p.riskLevel === 'MEDIUM').length,
      lowRiskCount: predictions.filter((p) => p.riskLevel === 'LOW').length,
    },
    featuredAdvisory: advisories[0] || null,
    scenarios,
    isDemo: true,
  });
};

exports.getDashboardAnalytics = async (req, res) => {
  const [locations, crops, weatherRecords, predictions, advisories, fieldReports, alerts] = await Promise.all([
    dataStore.listLocations(),
    dataStore.listCrops(),
    dataStore.listWeatherRecords(),
    dataStore.listPredictions(),
    dataStore.listAdvisories(),
    dataStore.listFieldReports(),
    dataStore.listAlerts(),
  ]);

  // Latest prediction per location
  const latestByLocation = new Map();
  for (const p of predictions) {
    const key = String(p.location || p.locationName);
    if (!latestByLocation.has(key)) latestByLocation.set(key, p);
  }
  const latestLocPreds = Array.from(latestByLocation.values());

  const highRiskCount = latestLocPreds.filter((p) => p.riskLevel === 'HIGH').length;
  const mediumRiskCount = latestLocPreds.filter((p) => p.riskLevel === 'MEDIUM').length;
  const lowRiskCount = latestLocPreds.filter((p) => p.riskLevel === 'LOW').length;

  // Crop-wise risk breakdown
  const cropDistribution = crops.map((c) => {
    const matching = predictions.filter((p) => p.cropName === c.name);
    return {
      crop: c.name,
      cropHi: c.nameHi,
      LOW: matching.filter((m) => m.riskLevel === 'LOW').length,
      MEDIUM: matching.filter((m) => m.riskLevel === 'MEDIUM').length,
      HIGH: matching.filter((m) => m.riskLevel === 'HIGH').length,
      avgScore: matching.length
        ? Number((matching.reduce((s, m) => s + Number(m.riskScore || 0), 0) / matching.length).toFixed(1))
        : 0,
    };
  });

  // Village-wise comparison
  const villageComparison = locations.map((l) => {
    const pred = latestByLocation.get(String(l._id)) || predictions.find((p) => p.locationName.includes(l.village));
    const w = weatherRecords.find((wr) => String(wr.location) === String(l._id));
    return {
      locationId: l._id,
      village: l.village,
      district: l.district,
      block: l.block,
      riskLevel: pred?.riskLevel || 'LOW',
      riskScore: pred?.riskScore ?? 15,
      cropName: pred?.cropName || 'Wheat',
      temperature: w?.temperature ?? 29,
      humidity: w?.humidity ?? 52,
      rainProbability: w?.rainProbability ?? 15,
      source: w?.source || 'demonstration',
    };
  });

  const sampleForecast = weatherRecords[0]?.forecast || [];

  res.json({
    dbStatus: dataStore.status(),
    summary: {
      totalVillages: locations.length,
      totalDistricts: new Set(locations.map((l) => l.district)).size,
      totalCrops: crops.length,
      highRiskCount,
      mediumRiskCount,
      lowRiskCount,
      totalAdvisories: advisories.length,
      totalFieldReports: fieldReports.length,
    },
    currentWeatherSnapshot: weatherRecords[0] || null,
    weatherTrend: sampleForecast,
    cropDistribution,
    villageComparison,
    recentAlerts: alerts.slice(0, 6),
    recentAdvisories: advisories.slice(0, 6),
    recentFieldReports: fieldReports.slice(0, 6),
  });
};

exports.exportReportsCSV = async (req, res) => {
  const { type = 'risk' } = req.query;

  let headers = [];
  let rows = [];

  if (type === 'field') {
    const reports = await dataStore.listFieldReports();
    headers = ['Date', 'Location', 'Crop', 'Observed Condition', 'Rainfall Affected', 'Status', 'Officer', 'Notes'];
    rows = reports.map((r) => [
      r.observationDate,
      r.locationName,
      r.cropName,
      r.dryingConditionsObserved,
      r.rainfallAffectedDrying ? 'Yes' : 'No',
      r.verificationStatus,
      r.officerName,
      (r.notes || '').replace(/"/g, '""'),
    ]);
  } else if (type === 'advisories') {
    const advisories = await dataStore.listAdvisories();
    headers = ['Code', 'Date', 'Village', 'District', 'Crop', 'Risk Level', 'Risk Score', 'Officer', 'Warning'];
    rows = advisories.map((a) => [
      a.advisoryCode,
      String(a.createdAt).split('T')[0],
      a.villageName,
      a.district,
      a.cropName,
      a.riskLevel,
      a.riskScore,
      a.officerName,
      (a.warningsEn || '').replace(/"/g, '""'),
    ]);
  } else {
    const predictions = await dataStore.listPredictions();
    headers = ['Date', 'Location', 'Crop', 'Risk Level', 'Risk Score', 'Engine', 'Demo Mode', 'Explanation'];
    rows = predictions.map((p) => [
      String(p.createdAt).split('T')[0],
      p.locationName,
      p.cropName,
      p.riskLevel,
      p.riskScore,
      p.engineUsed,
      p.isDemo ? 'Demonstration' : 'Live Weather',
      (p.explanation || '').replace(/"/g, '""'),
    ]);
  }

  const csvContent = [
    headers.join(','),
    ...rows.map((r) => r.map((cell) => `"${cell ?? ''}"`).join(',')),
  ].join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="anajrakshak-${type}-report.csv"`);
  res.send(csvContent);
};

exports.getSettings = (req, res) => {
  res.json({ settings: dataStore.getSettings(), dbStatus: dataStore.status() });
};

exports.updateSettings = (req, res) => {
  const settings = dataStore.updateSettings(req.body);
  res.json({ settings });
};
