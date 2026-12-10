const bcrypt = require('bcryptjs');
const { buildDemoWeather } = require('./weatherService');
const { SCIENTIFIC_DISCLAIMER_EN } = require('./riskEngine');

function createInitialSeedData() {
  const adminPass = bcrypt.hashSync('Admin@123', 10);
  const officerPass = bcrypt.hashSync('Officer@123', 10);
  const viewerPass = bcrypt.hashSync('Viewer@123', 10);

  const users = [
    {
      _id: 'usr_admin_01',
      name: 'Dr. Arvind Deshmukh',
      email: 'admin@anajrakshak.in',
      passwordHash: adminPass,
      role: 'Administrator',
      district: 'Bhopal',
      department: 'MP State Agricultural Intelligence Cell',
      active: true,
      createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    },
    {
      _id: 'usr_officer_01',
      name: 'Rajeshwari Patel',
      email: 'officer@anajrakshak.in',
      passwordHash: officerPass,
      role: 'Agricultural Officer',
      district: 'Sehore',
      department: 'Sehore Block Extension Office',
      active: true,
      createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    },
    {
      _id: 'usr_viewer_01',
      name: 'Kisan Seva Kendra Viewer',
      email: 'viewer@anajrakshak.in',
      passwordHash: viewerPass,
      role: 'Viewer',
      district: 'Vidisha',
      department: 'Gram Panchayat Information Desk',
      active: true,
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    },
  ];

  const locations = [
    {
      _id: 'loc_bhp_01',
      state: 'Madhya Pradesh',
      district: 'Bhopal',
      block: 'Phanda',
      village: 'Ratibad',
      latitude: 23.185,
      longitude: 77.316,
      isDemo: true,
      notes: 'Rabi wheat & gram cluster near Bhopal.',
    },
    {
      _id: 'loc_bhp_02',
      state: 'Madhya Pradesh',
      district: 'Bhopal',
      block: 'Berasia',
      village: 'Berasia Mandi',
      latitude: 23.634,
      longitude: 77.434,
      isDemo: true,
      notes: 'Major grain procurement & drying yard.',
    },
    {
      _id: 'loc_seh_01',
      state: 'Madhya Pradesh',
      district: 'Sehore',
      block: 'Sehore',
      village: 'Bilquisganj',
      latitude: 23.133,
      longitude: 77.152,
      isDemo: true,
      notes: 'Sharbati wheat & soybean post-harvest cluster.',
    },
    {
      _id: 'loc_seh_02',
      state: 'Madhya Pradesh',
      district: 'Sehore',
      block: 'Ashta',
      village: 'Kothri',
      latitude: 23.021,
      longitude: 76.722,
      isDemo: true,
      notes: 'Smallholder soybean & gram belt.',
    },
    {
      _id: 'loc_vid_01',
      state: 'Madhya Pradesh',
      district: 'Vidisha',
      block: 'Vidisha',
      village: 'Karariya',
      latitude: 23.525,
      longitude: 77.814,
      isDemo: true,
      notes: 'High-acreage wheat & gram farming village.',
    },
    {
      _id: 'loc_vid_02',
      state: 'Madhya Pradesh',
      district: 'Vidisha',
      block: 'Gyaraspur',
      village: 'Gyaraspur Khas',
      latitude: 23.671,
      longitude: 78.109,
      isDemo: true,
      notes: 'Marginal farmer cooperative cluster.',
    },
    {
      _id: 'loc_rai_01',
      state: 'Madhya Pradesh',
      district: 'Raisen',
      block: 'Sanchi',
      village: 'Salamatpur',
      latitude: 23.437,
      longitude: 77.674,
      isDemo: true,
      notes: 'Paddy & wheat double-cropping zone.',
    },
    {
      _id: 'loc_rai_02',
      state: 'Madhya Pradesh',
      district: 'Raisen',
      block: 'Obaidullaganj',
      village: 'Goharganj',
      latitude: 23.033,
      longitude: 77.571,
      isDemo: true,
      notes: 'Paddy & soybean drying zone.',
    },
  ];

  const crops = [
    {
      _id: 'crop_wheat',
      name: 'Wheat',
      nameHi: 'गेहूँ',
      season: 'Rabi',
      suitableDryingConditions:
        'Warm sunny days (24–38 °C), relative humidity below 65%, gentle wind (>= 5 km/h), and dry ground or plastic sheets.',
      suitableDryingConditionsHi:
        'तेज धूप वाले गर्म दिन (24–38 °C), 65% से कम आर्द्रता, हल्की हवा (>= 5 किमी/घंटा) और सूखी सतह या प्लास्टिक शीट।',
      recommendedMoistureInfo: 'Target safe storage moisture: ~12% (wet basis) prior to bagging.',
      moistureReference: 'FAO Grain Storage Guidelines & ICAR Post-Harvest Manual (configurable threshold)',
      precautions: [
        'Spread wheat in thin layers (3–5 cm) on tarpaulins or clean cemented floors.',
        'Turn grain every 2–3 hours to prevent moisture pockets.',
        'Cover before evening dew or approaching cloud bands.',
      ],
      precautionsHi: [
        'गेहूँ को तिरपाल या पक्के फर्श पर 3–5 सेमी की पतली परत में फैलाएं।',
        'हर 2–3 घंटे में अनाज को पलटें ताकि नमी एक जगह न रुके।',
        'शाम की ओस या बादल आने से पहले अनाज को ढक दें।',
      ],
      riskThresholds: {
        idealTempMin: 24,
        idealTempMax: 38,
        maxSafeHumidity: 65,
        rainProbCaution: 25,
        rainProbHigh: 55,
        minWindSpeed: 5,
      },
      thresholdReference: 'Configurable baseline derived from ICAR/FAO ambient drying guidelines.',
    },
    {
      _id: 'crop_rice',
      name: 'Rice',
      nameHi: 'धान / चावल',
      season: 'Kharif',
      suitableDryingConditions:
        'Moderate sun (25–37 °C) with frequent stirring to avoid rapid thermal fissuring; relative humidity below 68%.',
      suitableDryingConditionsHi:
        'संतुलित धूप (25–37 °C) और नियमित उलट-पलट ताकि दाने में दरार न आए; आर्द्रता 68% से कम हो।',
      recommendedMoistureInfo: 'Target safe storage moisture: ~13–14% for short-term, ~12% for long-term storage.',
      moistureReference: 'IRRI Post-Harvest Knowledge Bank & FAO Paddy Drying Guidelines',
      precautions: [
        'Dry freshly harvested paddy promptly; avoid leaving wet paddy stacked in sacks.',
        'Stir every 1–2 hours in midday sun to prevent kernel cracking.',
        'Use raised mats or bamboo platforms if soil is damp.',
      ],
      precautionsHi: [
        'कटाई के तुरंत बाद धान सुखाएं; गीले धान को बोरियों में बंद न रखें।',
        'दोपहर की धूप में हर 1–2 घंटे में पलटें ताकि दाने न टूटें।',
        'गीली मिट्टी पर न सुखाएं; ऊंची चटाई या पन्नी का उपयोग करें।',
      ],
      riskThresholds: {
        idealTempMin: 25,
        idealTempMax: 37,
        maxSafeHumidity: 68,
        rainProbCaution: 30,
        rainProbHigh: 60,
        minWindSpeed: 5,
      },
      thresholdReference: 'Configurable baseline adapted from IRRI/FAO open-air paddy drying notes.',
    },
    {
      _id: 'crop_soybean',
      name: 'Soybean',
      nameHi: 'सोयाबीन',
      season: 'Kharif',
      suitableDryingConditions:
        'Dry, well-ventilated weather (24–36 °C), relative humidity under 62%, and strong protection from late-monsoon showers.',
      suitableDryingConditionsHi:
        'शुष्क व हवादार मौसम (24–36 °C), 62% से कम आर्द्रता और मानसून के बादलों से पूर्ण सुरक्षा।',
      recommendedMoistureInfo: 'Target safe storage moisture: ~11–12% due to higher oil and protein sensitivity.',
      moistureReference: 'ICAR-Indian Institute of Soybean Research (IISR) Post-Harvest Advisory',
      precautions: [
        'High oilseed sensitivity: keep waterproof sheets ready next to the drying yard.',
        'Do not pile harvested pods when damp to prevent heating and fungal discoloration.',
        'Ensure air circulation underneath if drying under a shed.',
      ],
      precautionsHi: [
        'सोयाबीन नमी के प्रति अधिक संवेदनशील है; पास में तिरपाल हमेशा तैयार रखें।',
        'गीली फलियों का ढेर न लगाएं, अन्यथा दाने काले पड़ सकते हैं।',
        'शेड के नीचे सुखाते समय नीचे व चारों ओर हवा का प्रवाह बनाए रखें।',
      ],
      riskThresholds: {
        idealTempMin: 24,
        idealTempMax: 36,
        maxSafeHumidity: 62,
        rainProbCaution: 20,
        rainProbHigh: 50,
        minWindSpeed: 6,
      },
      thresholdReference: 'Configurable baseline informed by ICAR-IISR Kharif harvesting advisories.',
    },
    {
      _id: 'crop_maize',
      name: 'Maize',
      nameHi: 'मक्का',
      season: 'Kharif / Rabi',
      suitableDryingConditions:
        'Warm sunshine (23–37 °C), relative humidity below 64%, good cross-breeze for cob or shelled-kernel drying.',
      suitableDryingConditionsHi:
        'अच्छी धूप (23–37 °C), 64% से कम आर्द्रता और भुट्टे या दाने सुखाने के लिए अच्छी हवा।',
      recommendedMoistureInfo: 'Target safe storage moisture: ~12–13% for shelled grain.',
      moistureReference: 'FAO Maize Post-Harvest Compendium & ICAR-IIMR Guidelines',
      precautions: [
        'Sort damaged cobs before drying to minimize mould spread.',
        'Use raised cribs or clean sheets instead of bare earth.',
        'Cover tightly overnight when humidity rises above 70%.',
      ],
      precautionsHi: [
        'सुखाने से पहले खराब भुट्टों को अलग कर लें ताकि फफूंद न फैले।',
        'कच्ची जमीन की बजाय ऊंचे मचान या साफ शीट पर सुखाएं।',
        'रात में नमी बढ़ने पर फसल को अच्छी तरह ढक दें।',
      ],
      riskThresholds: {
        idealTempMin: 23,
        idealTempMax: 37,
        maxSafeHumidity: 64,
        rainProbCaution: 25,
        rainProbHigh: 55,
        minWindSpeed: 5,
      },
      thresholdReference: 'Configurable baseline based on FAO/ICAR-IIMR maize drying guidelines.',
    },
    {
      _id: 'crop_gram',
      name: 'Gram',
      nameHi: 'चना',
      season: 'Rabi',
      suitableDryingConditions:
        'Dry sunny weather (22–36 °C), relative humidity below 60%, zero rain risk during threshing and curing.',
      suitableDryingConditionsHi:
        'शुष्क धूप वाला मौसम (22–36 °C), 60% से कम आर्द्रता और गहाई व सुखाने के समय वर्षा रहित स्थिति।',
      recommendedMoistureInfo: 'Target safe storage moisture: ~10–12% for pulses.',
      moistureReference: 'ICAR-IIPR (Indian Institute of Pulses Research) Storage Guidelines',
      precautions: [
        'Pulses absorb ambient moisture rapidly; avoid leaving open during humid mornings.',
        'Dry on clean polythene or tarpaulin sheets and clean foreign matter.',
        'Store in dry gunny or lined bags only after cooling.',
      ],
      precautionsHi: [
        'दलहनी फसलें हवा की नमी तेजी से सोखती हैं; सुबह की नमी में खुला न छोड़ें।',
        'साफ पॉलिथीन या तिरपाल पर सुखाएं और कचरा अलग करें।',
        'धूप से ठंडा होने के बाद ही सूखी बोरियों में भरें।',
      ],
      riskThresholds: {
        idealTempMin: 22,
        idealTempMax: 36,
        maxSafeHumidity: 60,
        rainProbCaution: 20,
        rainProbHigh: 50,
        minWindSpeed: 5,
      },
      thresholdReference: 'Configurable baseline from ICAR-IIPR pulse storage recommendations.',
    },
  ];

  // Assign scenarios across MP villages so dashboard & map immediately show LOW, MEDIUM, HIGH distribution
  const scenarioPlan = [
    { locIdx: 0, scenario: 'favourable', cropIdx: 0 }, // Ratibad, Bhopal - Wheat - LOW
    { locIdx: 1, scenario: 'favourable', cropIdx: 4 }, // Berasia, Bhopal - Gram - LOW
    { locIdx: 2, scenario: 'high_risk', cropIdx: 0 },  // Bilquisganj, Sehore - Wheat - HIGH
    { locIdx: 3, scenario: 'moderate', cropIdx: 2 },   // Kothri, Sehore - Soybean - MEDIUM
    { locIdx: 4, scenario: 'favourable', cropIdx: 0 }, // Karariya, Vidisha - Wheat - LOW
    { locIdx: 5, scenario: 'moderate', cropIdx: 4 },   // Gyaraspur, Vidisha - Gram - MEDIUM
    { locIdx: 6, scenario: 'high_risk', cropIdx: 1 },  // Salamatpur, Raisen - Rice - HIGH
    { locIdx: 7, scenario: 'moderate', cropIdx: 2 },   // Goharganj, Raisen - Soybean - MEDIUM
  ];

  const weatherRecords = [];
  const riskPredictions = [];
  const advisories = [];
  const alerts = [];

  scenarioPlan.forEach((plan, idx) => {
    const loc = locations[plan.locIdx];
    const crop = crops[plan.cropIdx];
    const w = buildDemoWeather(loc, plan.scenario);
    const wId = `wrec_demo_${idx + 1}`;
    weatherRecords.push({
      _id: wId,
      location: loc._id,
      locationName: w.locationName,
      temperature: w.temperature,
      humidity: w.humidity,
      rainProbability: w.rainProbability,
      expectedRainfall: w.expectedRainfall,
      windSpeed: w.windSpeed,
      conditionSummary: w.conditionSummary,
      forecast: w.forecast,
      source: 'demonstration',
      scenarioTag: plan.scenario,
      recordedAt: new Date(Date.now() - idx * 3600000).toISOString(),
    });

    const riskLevel = plan.scenario === 'high_risk' ? 'HIGH' : plan.scenario === 'moderate' ? 'MEDIUM' : 'LOW';
    const riskScore = plan.scenario === 'high_risk' ? 84.5 : plan.scenario === 'moderate' ? 48.0 : 14.5;

    const predId = `pred_demo_${idx + 1}`;
    const factors =
      riskLevel === 'HIGH'
        ? [
            { factor: 'Very High Relative Humidity', value: `${w.humidity}%`, impact_points: 36, severity: 'high' },
            { factor: 'High Rainfall Probability', value: `${w.rainProbability}%`, impact_points: 28, severity: 'high' },
            { factor: 'Significant Expected Rainfall', value: `${w.expectedRainfall} mm`, impact_points: 18, severity: 'high' },
          ]
        : riskLevel === 'MEDIUM'
        ? [
            { factor: 'Elevated Relative Humidity', value: `${w.humidity}%`, impact_points: 24, severity: 'medium' },
            { factor: 'Uncertain Rain Probability', value: `${w.rainProbability}%`, impact_points: 16, severity: 'medium' },
          ]
        : [
            { factor: 'Dry Ambient Air', value: `${w.humidity}%`, impact_points: 3, severity: 'favourable' },
            { factor: 'Good Airflow for Moisture Removal', value: `${w.windSpeed} km/h`, impact_points: -4, severity: 'favourable' },
          ];

    const explanationEn =
      riskLevel === 'HIGH'
        ? `Upcoming weather in ${loc.village}, ${loc.district} indicates HIGH drying risk (${riskScore}/100) for ${crop.name} due to ${w.humidity}% humidity and ${w.rainProbability}% rainfall probability.`
        : riskLevel === 'MEDIUM'
        ? `Weather in ${loc.village}, ${loc.district} indicates MEDIUM drying risk (${riskScore}/100) for ${crop.name}. Moderate humidity (${w.humidity}%) requires watchful thin-layer drying.`
        : `Conditions in ${loc.village}, ${loc.district} are FAVOURABLE (${riskScore}/100) for sun-drying ${crop.name} with ${w.temperature} °C temperature and ${w.humidity}% humidity.`;

    const explanationHi =
      riskLevel === 'HIGH'
        ? `${loc.village}, ${loc.district} में ${w.humidity}% आर्द्रता और ${w.rainProbability}% वर्षा संभावना के कारण ${crop.nameHi} सुखाने का जोखिम उच्च (${riskScore}/100) है।`
        : riskLevel === 'MEDIUM'
        ? `${loc.village}, ${loc.district} में ${crop.nameHi} सुखाने का जोखिम मध्यम (${riskScore}/100) है। ${w.humidity}% नमी के कारण सावधानीपूर्वक सुखाएं।`
        : `${loc.village}, ${loc.district} में ${w.temperature} °C तापमान और ${w.humidity}% नमी के साथ ${crop.nameHi} सुखाने के लिए मौसम अनुकूल (${riskScore}/100) है।`;

    const recsEn =
      riskLevel === 'HIGH'
        ? [
            `Protect harvested ${crop.name} from rain and use a covered, well-ventilated drying arrangement.`,
            'Use waterproof tarpaulins and raised bamboo/polythene sheets away from damp soil.',
            'Turn grain frequently to prevent heat buildup until dry sunshine returns.',
          ]
        : riskLevel === 'MEDIUM'
        ? [
            `Dry ${crop.name} in thin layers (3–5 cm) and stir 3–4 times during midday sun.`,
            'Keep tarpaulin covers ready nearby in case clouds thicken.',
            'Bundle and cover grain before evening dew.',
          ]
        : [
            `Proceed with open-air sun drying of ${crop.name} on clean sheets or concrete floors.`,
            'Turn grain every 2–3 hours and cool before bagging.',
          ];

    const recsHi =
      riskLevel === 'HIGH'
        ? [
            `कटी हुई ${crop.nameHi} को बारिश से बचाएं और हवादार ढके हुए स्थान में रखें।`,
            'तिरपाल और ऊंची चटाई का उपयोग करें, गीली जमीन से दूर रखें।',
            'धूप निकलने तक अनाज को बार-बार पलटते रहें।',
          ]
        : riskLevel === 'MEDIUM'
        ? [
            `${crop.nameHi} को 3–5 सेमी की पतली परत में सुखाएं और दोपहर में 3–4 बार पलटें।`,
            'बादल आने पर ढकने के लिए पास में तिरपाल रखें।',
            'शाम की ओस से पहले अनाज इकट्ठा कर ढक दें।',
          ]
        : [
            `${crop.nameHi} को साफ शीट या पक्के फर्श पर खुले में धूप में सुखाएं।`,
            'हर 2–3 घंटे में पलटें और ठंडा करके ही बोरियों में भरें।',
          ];

    riskPredictions.push({
      _id: predId,
      location: loc._id,
      crop: crop._id,
      weatherRecord: wId,
      locationName: `${loc.village}, ${loc.district}`,
      cropName: crop.name,
      riskLevel,
      riskScore,
      engineUsed: 'demonstration_baseline',
      contributingFactors: factors,
      explanation: explanationEn,
      explanationHi,
      recommendations: recsEn,
      recommendationsHi: recsHi,
      disclaimer: SCIENTIFIC_DISCLAIMER_EN,
      isDemo: true,
      scenarioName: plan.scenario,
      createdAt: new Date(Date.now() - idx * 3600000).toISOString(),
    });

    if (idx < 4) {
      advisories.push({
        _id: `adv_demo_${idx + 1}`,
        advisoryCode: `AR-MP-2026-00${idx + 1}`,
        location: loc._id,
        villageName: loc.village,
        district: loc.district,
        block: loc.block,
        state: loc.state,
        crop: crop._id,
        cropName: crop.name,
        cropNameHi: crop.nameHi,
        riskPrediction: predId,
        riskLevel,
        riskScore,
        weatherSummary: {
          temperature: w.temperature,
          humidity: w.humidity,
          rainProbability: w.rainProbability,
          expectedRainfall: w.expectedRainfall,
          windSpeed: w.windSpeed,
          source: 'demonstration',
        },
        warningsEn: explanationEn,
        warningsHi: explanationHi,
        recommendationsEn: recsEn,
        recommendationsHi: recsHi,
        advisoryTextEn: recsEn[0],
        advisoryTextHi: recsHi[0],
        languageOption: 'bilingual',
        officerName: 'Rajeshwari Patel (Block Officer)',
        isDemo: true,
        createdAt: new Date(Date.now() - idx * 7200000).toISOString(),
      });
    }

    if (riskLevel !== 'LOW') {
      alerts.push({
        _id: `alt_demo_${idx + 1}`,
        location: loc._id,
        locationName: `${loc.village}, ${loc.district}`,
        cropName: crop.name,
        severity: riskLevel,
        titleEn: `${riskLevel} Drying Risk Alert — ${loc.village} (${crop.name})`,
        titleHi: `${riskLevel === 'HIGH' ? 'उच्च' : 'मध्यम'} फसल सुखाने जोखिम चेतावनी — ${loc.village} (${crop.nameHi})`,
        messageEn: explanationEn,
        messageHi: explanationHi,
        source: 'demonstration',
        acknowledged: false,
        createdAt: new Date(Date.now() - idx * 5400000).toISOString(),
      });
    }
  });

  const fieldReports = [
    {
      _id: 'fld_01',
      location: 'loc_seh_01',
      locationName: 'Bilquisganj, Sehore',
      crop: 'crop_wheat',
      cropName: 'Wheat',
      observationDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      dryingConditionsObserved: 'Unsuitable / Wet',
      rainfallAffectedDrying: true,
      notes: 'Evening drizzle increased courtyard moisture; farmers shifted wheat bundles under Panchayat tin shed using tarpaulins.',
      verificationStatus: 'Verified',
      officerName: 'Rajeshwari Patel',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      _id: 'fld_02',
      location: 'loc_bhp_01',
      locationName: 'Ratibad, Bhopal',
      crop: 'crop_wheat',
      cropName: 'Wheat',
      observationDate: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0],
      dryingConditionsObserved: 'Favourable',
      rainfallAffectedDrying: false,
      notes: 'Clear afternoon sun and steady breeze; thin-layer drying on polythene sheets progressed smoothly.',
      verificationStatus: 'Verified',
      officerName: 'Dr. Arvind Deshmukh',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      _id: 'fld_03',
      location: 'loc_rai_01',
      locationName: 'Salamatpur, Raisen',
      crop: 'crop_rice',
      cropName: 'Rice',
      observationDate: new Date().toISOString().split('T')[0],
      dryingConditionsObserved: 'Partially Affected',
      rainfallAffectedDrying: false,
      notes: 'High morning humidity slowed drying; advised farmers to wait until 11 AM before spreading paddy.',
      verificationStatus: 'Action Needed',
      officerName: 'Rajeshwari Patel',
      createdAt: new Date().toISOString(),
    },
  ];

  const settings = {
    organizationName: 'Madhya Pradesh Post-Harvest Weather Intelligence Cell',
    defaultState: 'Madhya Pradesh',
    weatherMode: 'auto', // 'auto' (live Open-Meteo with demo fallback) | 'demo'
    defaultDemoScenario: 'moderate',
    enableHindiAdvisories: true,
    mlServiceUrl: process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000',
  };

  return {
    users,
    locations,
    crops,
    weatherRecords,
    riskPredictions,
    advisories,
    fieldReports,
    alerts,
    settings,
  };
}

module.exports = { createInitialSeedData };
