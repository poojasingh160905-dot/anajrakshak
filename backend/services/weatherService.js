/**
 * Weather Service for AnajRakshak
 *
 * Uses Open-Meteo Forecast API (no API key required) for live location-specific
 * weather and 7-day forecasts. If the external API is unreachable or demonstration
 * mode is selected, returns clearly labelled demonstration weather data across
 * three scenarios (Favourable, Moderate/Uncertain, High Rain & Humidity).
 */

const DEMO_SCENARIOS = {
  favourable: {
    scenarioKey: 'favourable',
    label: 'Scenario 1: Favourable Drying Conditions',
    labelHi: 'परिदृश्य 1: फसल सुखाने के लिए अनुकूल मौसम',
    temperature: 33.4,
    humidity: 38,
    rainProbability: 6,
    expectedRainfall: 0.0,
    windSpeed: 12.5,
    conditionSummary: 'Clear & Dry Sunshine',
    forecast: [
      { dayOffset: 0, tempMax: 34, tempMin: 20, humidity: 38, rainProbability: 6, expectedRainfall: 0, windSpeed: 12.5, condition: 'Clear Sun' },
      { dayOffset: 1, tempMax: 35, tempMin: 21, humidity: 36, rainProbability: 5, expectedRainfall: 0, windSpeed: 13.0, condition: 'Sunny & Breezy' },
      { dayOffset: 2, tempMax: 34, tempMin: 20, humidity: 40, rainProbability: 10, expectedRainfall: 0, windSpeed: 11.2, condition: 'Clear Sun' },
      { dayOffset: 3, tempMax: 33, tempMin: 19, humidity: 42, rainProbability: 12, expectedRainfall: 0, windSpeed: 10.4, condition: 'Mostly Clear' },
      { dayOffset: 4, tempMax: 34, tempMin: 20, humidity: 39, rainProbability: 8, expectedRainfall: 0, windSpeed: 11.8, condition: 'Clear Sun' },
      { dayOffset: 5, tempMax: 35, tempMin: 21, humidity: 37, rainProbability: 5, expectedRainfall: 0, windSpeed: 12.2, condition: 'Dry Sunshine' },
      { dayOffset: 6, tempMax: 34, tempMin: 20, humidity: 41, rainProbability: 10, expectedRainfall: 0, windSpeed: 10.8, condition: 'Clear' },
    ],
  },
  moderate: {
    scenarioKey: 'moderate',
    label: 'Scenario 2: Moderate Humidity & Uncertain Weather',
    labelHi: 'परिदृश्य 2: मध्यम नमी और अनिश्चित मौसम',
    temperature: 27.6,
    humidity: 65,
    rainProbability: 38,
    expectedRainfall: 1.4,
    windSpeed: 7.1,
    conditionSummary: 'Partly Cloudy & Humid',
    forecast: [
      { dayOffset: 0, tempMax: 28, tempMin: 19, humidity: 65, rainProbability: 38, expectedRainfall: 1.4, windSpeed: 7.1, condition: 'Partly Cloudy' },
      { dayOffset: 1, tempMax: 27, tempMin: 18, humidity: 68, rainProbability: 42, expectedRainfall: 2.1, windSpeed: 6.5, condition: 'Light Shower Risk' },
      { dayOffset: 2, tempMax: 29, tempMin: 19, humidity: 61, rainProbability: 28, expectedRainfall: 0.4, windSpeed: 8.0, condition: 'Scattered Clouds' },
      { dayOffset: 3, tempMax: 30, tempMin: 20, humidity: 56, rainProbability: 18, expectedRainfall: 0.0, windSpeed: 9.2, condition: 'Clearing' },
      { dayOffset: 4, tempMax: 31, tempMin: 20, humidity: 54, rainProbability: 15, expectedRainfall: 0.0, windSpeed: 9.8, condition: 'Mostly Sunny' },
      { dayOffset: 5, tempMax: 29, tempMin: 19, humidity: 60, rainProbability: 25, expectedRainfall: 0.2, windSpeed: 7.8, condition: 'Partly Cloudy' },
      { dayOffset: 6, tempMax: 30, tempMin: 20, humidity: 58, rainProbability: 20, expectedRainfall: 0.0, windSpeed: 8.5, condition: 'Mild Breeze' },
    ],
  },
  high_risk: {
    scenarioKey: 'high_risk',
    label: 'Scenario 3: High Humidity & High Rainfall Probability',
    labelHi: 'परिदृश्य 3: उच्च आर्द्रता और भारी वर्षा की संभावना',
    temperature: 23.8,
    humidity: 82,
    rainProbability: 75,
    expectedRainfall: 9.6,
    windSpeed: 5.2,
    conditionSummary: 'Overcast & Rain Threat',
    forecast: [
      { dayOffset: 0, tempMax: 24, tempMin: 18, humidity: 82, rainProbability: 75, expectedRainfall: 9.6, windSpeed: 5.2, condition: 'Rain Likely' },
      { dayOffset: 1, tempMax: 23, tempMin: 17, humidity: 86, rainProbability: 82, expectedRainfall: 14.2, windSpeed: 4.8, condition: 'Moderate Rain' },
      { dayOffset: 2, tempMax: 25, tempMin: 18, humidity: 78, rainProbability: 64, expectedRainfall: 5.5, windSpeed: 6.1, condition: 'Overcast & Damp' },
      { dayOffset: 3, tempMax: 26, tempMin: 18, humidity: 72, rainProbability: 45, expectedRainfall: 2.0, windSpeed: 7.4, condition: 'Cloudy' },
      { dayOffset: 4, tempMax: 28, tempMin: 19, humidity: 64, rainProbability: 24, expectedRainfall: 0.3, windSpeed: 8.6, condition: 'Gradual Clearing' },
      { dayOffset: 5, tempMax: 30, tempMin: 19, humidity: 55, rainProbability: 14, expectedRainfall: 0.0, windSpeed: 9.5, condition: 'Partly Sunny' },
      { dayOffset: 6, tempMax: 31, tempMin: 20, humidity: 50, rainProbability: 10, expectedRainfall: 0.0, windSpeed: 10.2, condition: 'Dry Window' },
    ],
  },
};

function formatDateOffset(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

function wmoCodeToText(code) {
  if (code === 0) return 'Clear Sky';
  if ([1, 2, 3].includes(code)) return 'Partly Cloudy';
  if ([45, 48].includes(code)) return 'Mist / Fog';
  if ([51, 53, 55, 61, 63, 65].includes(code)) return 'Rain Showers';
  if ([80, 81, 82, 95, 96, 99].includes(code)) return 'Heavy Rain / Storm Risk';
  return 'Variable Clouds';
}

function buildDemoWeather(location, scenarioKey = 'moderate') {
  const base = DEMO_SCENARIOS[scenarioKey] || DEMO_SCENARIOS.moderate;
  // Deterministic gentle regional variance so each village has distinct demo readings
  const seedHash = Math.abs(
    Math.round((location.latitude || 23.2) * 100 + (location.longitude || 77.4) * 100)
  ) % 5;

  const temp = Number((base.temperature + (seedHash - 2) * 0.4).toFixed(1));
  const hum = Math.min(96, Math.max(22, Math.round(base.humidity + (seedHash - 2) * 1.5)));
  const rainProb = Math.min(95, Math.max(2, Math.round(base.rainProbability + (seedHash - 2) * 2)));

  return {
    locationId: String(location._id || location.id),
    locationName: `${location.village}, ${location.district}`,
    temperature: temp,
    humidity: hum,
    rainProbability: rainProb,
    expectedRainfall: base.expectedRainfall,
    windSpeed: base.windSpeed,
    conditionSummary: base.conditionSummary,
    source: 'demonstration',
    isLive: false,
    scenarioTag: base.scenarioKey,
    scenarioLabel: base.label,
    scenarioLabelHi: base.labelHi,
    recordedAt: new Date().toISOString(),
    forecast: base.forecast.map((f) => ({
      date: formatDateOffset(f.dayOffset),
      tempMax: f.tempMax,
      tempMin: f.tempMin,
      humidity: f.humidity,
      rainProbability: f.rainProbability,
      expectedRainfall: f.expectedRainfall,
      windSpeed: f.windSpeed,
      condition: f.condition,
    })),
  };
}

async function fetchLiveWeatherForLocation(location, { forceDemo = false, scenario = null } = {}) {
  if (forceDemo || scenario) {
    return buildDemoWeather(location, scenario || 'moderate');
  }

  const lat = location.latitude;
  const lon = location.longitude;
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_mean` +
    `&timezone=Asia%2FKolkata&forecast_days=7`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }
    const data = await res.json();
    const cur = data.current || {};
    const daily = data.daily || {};

    const forecast = (daily.time || []).map((date, idx) => ({
      date,
      tempMax: Number((daily.temperature_2m_max?.[idx] ?? 30).toFixed(1)),
      tempMin: Number((daily.temperature_2m_min?.[idx] ?? 18).toFixed(1)),
      humidity: Math.round(daily.relative_humidity_2m_mean?.[idx] ?? cur.relative_humidity_2m ?? 50),
      rainProbability: Math.round(daily.precipitation_probability_max?.[idx] ?? 0),
      expectedRainfall: Number((daily.precipitation_sum?.[idx] ?? 0).toFixed(2)),
      windSpeed: Number((daily.wind_speed_10m_max?.[idx] ?? cur.wind_speed_10m ?? 8).toFixed(1)),
      condition: wmoCodeToText(daily.weather_code?.[idx]),
    }));

    return {
      locationId: String(location._id || location.id),
      locationName: `${location.village}, ${location.district}`,
      temperature: Number((cur.temperature_2m ?? forecast[0]?.tempMax ?? 28).toFixed(1)),
      humidity: Math.round(cur.relative_humidity_2m ?? forecast[0]?.humidity ?? 52),
      rainProbability: Math.round(forecast[0]?.rainProbability ?? 10),
      expectedRainfall: Number((cur.precipitation ?? forecast[0]?.expectedRainfall ?? 0).toFixed(2)),
      windSpeed: Number((cur.wind_speed_10m ?? forecast[0]?.windSpeed ?? 8).toFixed(1)),
      conditionSummary: wmoCodeToText(cur.weather_code),
      source: 'open-meteo-live',
      isLive: true,
      scenarioTag: null,
      recordedAt: new Date().toISOString(),
      forecast,
    };
  } catch (err) {
    clearTimeout(timeout);
    const fallback = buildDemoWeather(location, 'moderate');
    fallback.fallbackReason = `Live Weather API unavailable (${err.message}). Showing clearly labelled demonstration weather data.`;
    return fallback;
  }
}

module.exports = {
  DEMO_SCENARIOS,
  buildDemoWeather,
  fetchLiveWeatherForLocation,
};
