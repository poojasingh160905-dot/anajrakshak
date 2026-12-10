/**
 * Risk Prediction & Bilingual Advisory Engine for AnajRakshak
 *
 * Calls the Python Scikit-learn FastAPI service when ML_SERVICE_URL is reachable,
 * and falls back cleanly to the identical transparent rule-based baseline so
 * predictions remain dependable in all environments.
 */

const SCIENTIFIC_DISCLAIMER_EN =
  'This assessment evaluates weather-based open-air drying suitability using meteorological conditions and configurable crop thresholds. It does not directly measure internal grain moisture content or guarantee against spoilage.';

const SCIENTIFIC_DISCLAIMER_HI =
  'यह आकलन मौसम की स्थिति और फसल मानकों के आधार पर खुले में फसल सुखाने की उपयुक्तता का अनुमान है। यह अनाज की आंतरिक नमी की प्रयोगशाला जांच नहीं है और न ही खराब होने की गारंटी देता है।';

function runRuleBaseline(crop, weather) {
  const th = crop.riskThresholds || {
    idealTempMin: 24,
    idealTempMax: 38,
    maxSafeHumidity: 65,
    rainProbCaution: 25,
    rainProbHigh: 55,
    minWindSpeed: 5,
  };

  const temp = Number(weather.temperature);
  const rh = Number(weather.humidity);
  const rainProb = Number(weather.rainProbability);
  const rainMm = Number(weather.expectedRainfall || 0);
  const wind = Number(weather.windSpeed);
  const forecast = Array.isArray(weather.forecast) ? weather.forecast : [];
  const next48h = forecast.slice(0, 2);
  const fcRhAvg = next48h.length
    ? next48h.reduce((s, d) => s + Number(d.humidity || rh), 0) / next48h.length
    : rh;
  const fcRainMax = next48h.length
    ? Math.max(...next48h.map((d) => Number(d.rainProbability || 0)))
    : rainProb;

  const factors = [];
  let score = 0;

  if (rh >= th.maxSafeHumidity + 12) {
    score += 36;
    factors.push({
      factor: 'Very High Relative Humidity',
      value: `${rh}% (safe <= ${th.maxSafeHumidity}%)`,
      impact_points: 36,
      severity: 'high',
    });
  } else if (rh >= th.maxSafeHumidity) {
    score += 24;
    factors.push({
      factor: 'Elevated Relative Humidity',
      value: `${rh}% (safe <= ${th.maxSafeHumidity}%)`,
      impact_points: 24,
      severity: 'medium',
    });
  } else if (rh >= th.maxSafeHumidity - 10) {
    score += 11;
    factors.push({
      factor: 'Moderate Ambient Humidity',
      value: `${rh}%`,
      impact_points: 11,
      severity: 'low',
    });
  } else {
    score += 3;
    factors.push({
      factor: 'Dry Ambient Air',
      value: `${rh}%`,
      impact_points: 3,
      severity: 'favourable',
    });
  }

  if (rainProb >= th.rainProbHigh) {
    score += 28;
    factors.push({
      factor: 'High Rainfall Probability',
      value: `${rainProb}%`,
      impact_points: 28,
      severity: 'high',
    });
  } else if (rainProb >= th.rainProbCaution) {
    score += 16;
    factors.push({
      factor: 'Uncertain Rain Probability',
      value: `${rainProb}%`,
      impact_points: 16,
      severity: 'medium',
    });
  } else {
    score += 2;
  }

  if (rainMm >= 5) {
    score += 18;
    factors.push({
      factor: 'Significant Expected Rainfall',
      value: `${rainMm} mm`,
      impact_points: 18,
      severity: 'high',
    });
  } else if (rainMm >= 1) {
    score += 10;
    factors.push({
      factor: 'Light Expected Rainfall',
      value: `${rainMm} mm`,
      impact_points: 10,
      severity: 'medium',
    });
  } else if (rainMm > 0.1) {
    score += 4;
    factors.push({
      factor: 'Trace Precipitation Expected',
      value: `${rainMm} mm`,
      impact_points: 4,
      severity: 'low',
    });
  }

  if (temp < th.idealTempMin - 4) {
    score += 10;
    factors.push({
      factor: 'Cool Temperature Slows Evaporation',
      value: `${temp} °C`,
      impact_points: 10,
      severity: 'medium',
    });
  } else if (temp < th.idealTempMin) {
    score += 5;
    factors.push({
      factor: 'Slightly Cool Drying Temperature',
      value: `${temp} °C`,
      impact_points: 5,
      severity: 'low',
    });
  }

  if (wind < th.minWindSpeed) {
    score += 8;
    factors.push({
      factor: 'Low Wind / Limited Ventilation',
      value: `${wind} km/h`,
      impact_points: 8,
      severity: 'medium',
    });
  } else if (wind >= 10 && rainProb < th.rainProbCaution) {
    score = Math.max(0, score - 4);
    factors.push({
      factor: 'Good Airflow for Moisture Removal',
      value: `${wind} km/h`,
      impact_points: -4,
      severity: 'favourable',
    });
  }

  if (fcRainMax >= 60 || fcRhAvg >= 75) {
    score += 10;
    factors.push({
      factor: 'Unfavourable 48h Forecast Trend',
      value: `Peak Rain ${fcRainMax}% / Avg RH ${Math.round(fcRhAvg)}%`,
      impact_points: 10,
      severity: 'high',
    });
  } else if (fcRainMax >= 35 || fcRhAvg >= 65) {
    score += 5;
    factors.push({
      factor: 'Cautionary 48h Forecast Trend',
      value: `Peak Rain ${fcRainMax}% / Avg RH ${Math.round(fcRhAvg)}%`,
      impact_points: 5,
      severity: 'medium',
    });
  }

  const finalScore = Number(Math.min(100, Math.max(0, score)).toFixed(1));
  const riskLevel = finalScore >= 60 ? 'HIGH' : finalScore >= 32 ? 'MEDIUM' : 'LOW';

  return {
    riskLevel,
    riskScore: finalScore,
    engineUsed: 'rule_based_baseline',
    mlProbabilities: null,
    contributingFactors: factors.sort((a, b) => b.impact_points - a.impact_points),
    fcRhAvg,
    fcRainMax,
  };
}

function buildBilingualExplanationAndAdvice({ crop, locationName, weather, riskLevel, riskScore }) {
  const cropEn = crop.name;
  const cropHi = crop.nameHi || crop.name;
  const rh = weather.humidity;
  const rp = weather.rainProbability;
  const temp = weather.temperature;
  const rainMm = weather.expectedRainfall || 0;

  if (riskLevel === 'HIGH') {
    return {
      explanationEn: `Weather conditions in ${locationName} indicate HIGH drying risk (score ${riskScore}/100) for ${cropEn}. High humidity (${rh}%) and elevated rain probability (${rp}%, ${rainMm} mm expected) can re-wet spread grain and slow safe evaporation.`,
      explanationHi: `${locationName} में मौसम की स्थिति ${cropHi} सुखाने के लिए उच्च जोखिम (स्कोर ${riskScore}/100) दर्शाती है। अधिक आर्द्रता (${rh}%) और वर्षा की संभावना (${rp}%, ${rainMm} मिमी) के कारण खुले में अनाज फिर से भीग सकता है।`,
      warningsEn: `Avoid leaving harvested ${cropEn} uncovered outdoors. High rain probability (${rp}%) and humidity (${rh}%) pose moisture re-absorption risk.`,
      warningsHi: `कटी हुई ${cropHi} को खुले में बिना ढके न छोड़ें। वर्षा (${rp}%) और नमी (${rh}%) से अनाज खराब होने का खतरा है।`,
      recommendationsEn: [
        `Upcoming weather conditions may not be suitable for open-air drying. Protect harvested ${cropEn} from rain using waterproof tarpaulins or plastic sheets.`,
        'Shift grain under a covered, well-ventilated veranda, tin/thatched shed, or community shelter rather than bare wet ground.',
        'Do not heap damp grain tightly; spread in shallow ridges on raised bamboo mats or dry plastic sheets and turn every 2–3 hours for airflow.',
        'Wait for a clear sunny window before sealing grain into airtight storage sacks or metal bins.',
      ],
      recommendationsHi: [
        `आगामी मौसम खुले में ${cropHi} सुखाने के लिए उपयुक्त नहीं है। फसल को बारिश से बचाने के लिए तिरपाल या मजबूत प्लास्टिक शीट से ढकें।`,
        'अनाज को गीली जमीन की बजाय हवादार छत, बरामदे, टिन शेड या सामुदायिक शेड के नीचे सुरक्षित रखें।',
        'नमी वाले अनाज का ऊंचा ढेर न लगाएं; ऊंची चटाई या सूखी शीट पर पतली परत में फैलाकर हर 2–3 घंटे में पलटें।',
        'धूप निकलने और मौसम साफ होने के बाद ही अनाज को बोरियों या भंडारण टंकी में भरें।',
      ],
    };
  }

  if (riskLevel === 'MEDIUM') {
    return {
      explanationEn: `Weather conditions in ${locationName} show MEDIUM drying risk (score ${riskScore}/100) for ${cropEn}. Moderate humidity (${rh}%) or uncertain rain probability (${rp}%) may slow drying speed and require close monitoring.`,
      explanationHi: `${locationName} में ${cropHi} सुखाने के लिए मध्यम जोखिम (स्कोर ${riskScore}/100) है। मध्यम नमी (${rh}%) या बदलते मौसम (${rp}% वर्षा संभावना) से सुखाने की गति धीमी हो सकती है।`,
      warningsEn: `Partial cloud cover or ${rh}% humidity may delay drying. Keep tarpaulin covers ready beside the drying floor.`,
      warningsHi: `हल्के बादल या ${rh}% नमी के कारण फसल देर से सूख सकती है। सुखाने के स्थान के पास तिरपाल तैयार रखें।`,
      recommendationsEn: [
        `Dry ${cropEn} in thin layers (3–5 cm) on clean polythene sheets or cemented platforms rather than directly on soil.`,
        'Turn the spread grain 3–4 times during peak midday sunlight (11:00 AM – 3:30 PM) to promote uniform drying.',
        'Keep waterproof tarpaulins folded nearby so grain can be bundled and covered quickly if clouds build up.',
        'Gather and cover the grain before evening dew settles around 5:00 PM.',
      ],
      recommendationsHi: [
        `${cropHi} को कच्ची मिट्टी की बजाय साफ प्लास्टिक शीट या पक्के चबूतरे पर 3–5 सेमी की पतली परत में सुखाएं।`,
        'तेज धूप (सुबह 11 से दोपहर 3:30 बजे) के दौरान अनाज को 3–4 बार पलटें ताकि समान रूप से सूखे।',
        'बादल दिखते ही तुरंत ढकने के लिए पास में तिरपाल या पॉलिथीन शीट तैयार रखें।',
        'शाम 5 बजे के आसपास ओस गिरने से पहले अनाज को इकट्ठा कर ढक दें।',
      ],
    };
  }

  return {
    explanationEn: `Weather conditions in ${locationName} appear relatively FAVOURABLE (LOW risk, score ${riskScore}/100) for drying ${cropEn}. Warm temperature (${temp} °C), lower humidity (${rh}%), and low rain probability (${rp}%) support natural sun drying.`,
    explanationHi: `${locationName} में मौसम की स्थिति ${cropHi} सुखाने के लिए अपेक्षाकृत अनुकूल (कम जोखिम, स्कोर ${riskScore}/100) है। अच्छा तापमान (${temp} °C), कम नमी (${rh}%) और कम वर्षा संभावना (${rp}%) प्राकृतिक रूप से सुखाने में सहायक हैं।`,
    warningsEn: 'Conditions are favourable today. Continue normal sun-drying vigilance and protect grain from evening dew.',
    warningsHi: 'आज का मौसम फसल सुखाने के लिए अनुकूल है। सामान्य सावधानी रखें और शाम की ओस से बचाएं।',
    recommendationsEn: [
      `Proceed with open-air sun drying of ${cropEn} on clean raised mats, tarpaulins, or concrete floors.`,
      'Spread grain evenly in thin layers and stir every 2–3 hours for consistent airflow.',
      'Avoid drying directly on bare damp soil to prevent dust contamination and bottom moisture uptake.',
      'Cool the sun-warmed grain in shade before bagging for storage.',
    ],
    recommendationsHi: [
      `साफ चटाई, तिरपाल या पक्के फर्श पर खुले में ${cropHi} को धूप में सुखाएं।`,
      'अनाज को पतली परत में फैलाएं और हवा के बेहतर प्रवाह के लिए हर 2–3 घंटे में पलटते रहें।',
      'धूल और जमीन की नमी से बचाने के लिए सीधे कच्ची मिट्टी पर न सुखाएं।',
      'भंडारण के लिए बोरियों में भरने से पहले धूप में गर्म हुए अनाज को छाया में ठंडा होने दें।',
    ],
  };
}

async function predictDryingRisk({ crop, location, weather }) {
  const baseline = runRuleBaseline(crop, weather);
  let result = { ...baseline };

  const mlUrl = process.env.ML_SERVICE_URL;
  if (mlUrl) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2200);
    try {
      const resp = await fetch(`${mlUrl.replace(/\/$/, '')}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          crop_type: crop.name,
          temperature: Number(weather.temperature),
          humidity: Number(weather.humidity),
          rain_probability: Number(weather.rainProbability),
          expected_rainfall: Number(weather.expectedRainfall || 0),
          wind_speed: Number(weather.windSpeed),
          forecast_humidity_avg: baseline.fcRhAvg,
          forecast_rain_max_prob: baseline.fcRainMax,
          thresholds: {
            ideal_temp_min: crop.riskThresholds?.idealTempMin ?? 24,
            ideal_temp_max: crop.riskThresholds?.idealTempMax ?? 38,
            max_safe_rh: crop.riskThresholds?.maxSafeHumidity ?? 65,
            rain_prob_caution: crop.riskThresholds?.rainProbCaution ?? 25,
            rain_prob_high: crop.riskThresholds?.rainProbHigh ?? 55,
            min_wind: crop.riskThresholds?.minWindSpeed ?? 5,
          },
        }),
      });
      clearTimeout(timer);
      if (resp.ok) {
        const mlData = await resp.json();
        result = {
          riskLevel: mlData.risk_level || baseline.riskLevel,
          riskScore: mlData.risk_score ?? baseline.riskScore,
          engineUsed: mlData.engine || 'scikit_learn_hybrid',
          mlProbabilities: mlData.ml_probabilities || null,
          contributingFactors: mlData.contributing_factors || baseline.contributingFactors,
        };
      }
    } catch (_) {
      clearTimeout(timer);
      // Graceful fallback to transparent rule-based baseline
    }
  }

  const locationName = location
    ? `${location.village}, ${location.district}`
    : weather.locationName || 'Selected Village';

  const bilingual = buildBilingualExplanationAndAdvice({
    crop,
    locationName,
    weather,
    riskLevel: result.riskLevel,
    riskScore: result.riskScore,
  });

  return {
    riskLevel: result.riskLevel,
    riskScore: result.riskScore,
    engineUsed: result.engineUsed,
    mlProbabilities: result.mlProbabilities,
    contributingFactors: result.contributingFactors,
    explanation: bilingual.explanationEn,
    explanationHi: bilingual.explanationHi,
    warningsEn: bilingual.warningsEn,
    warningsHi: bilingual.warningsHi,
    recommendations: bilingual.recommendationsEn,
    recommendationsHi: bilingual.recommendationsHi,
    disclaimer: SCIENTIFIC_DISCLAIMER_EN,
    disclaimerHi: SCIENTIFIC_DISCLAIMER_HI,
  };
}

module.exports = {
  predictDryingRisk,
  runRuleBaseline,
  SCIENTIFIC_DISCLAIMER_EN,
  SCIENTIFIC_DISCLAIMER_HI,
};
