import React, { useEffect, useState } from 'react';
import {
  Cpu,
  Sliders,
  Info,
  CheckCircle2,
  AlertCircle,
  BarChart2,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { RiskBadge, DataSourceBadge } from '../components/RiskBadge';

export default function RiskPredictionPage() {
  const { lang } = useLanguage();
  const [locations, setLocations] = useState([]);
  const [crops, setCrops] = useState([]);
  const [locationId, setLocationId] = useState('');
  const [cropId, setCropId] = useState('');
  const [weatherMode, setWeatherMode] = useState('scenario'); // 'live' | 'scenario' | 'custom'
  const [scenario, setScenario] = useState('high_risk');
  const [customWeather, setCustomWeather] = useState({
    temperature: 26,
    humidity: 78,
    rainProbability: 65,
    expectedRainfall: 6.5,
    windSpeed: 5.5,
  });

  const [result, setResult] = useState(null);
  const [mlMetrics, setMlMetrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/locations'),
      api.get('/crops'),
      api.get('/predictions/ml-metrics'),
    ])
      .then(([locRes, cropRes, metRes]) => {
        const locs = locRes.data.locations || [];
        const crps = cropRes.data.crops || [];
        setLocations(locs);
        setCrops(crps);
        if (locs.length) setLocationId(locs[2]?._id || locs[0]._id); // Sehore default
        if (crps.length) setCropId(crps[0]._id);
        setMlMetrics(metRes.data);
      })
      .catch((err) => setError(err.message));
  }, []);

  const runAnalysis = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        locationId,
        cropId,
        weatherMode: weatherMode === 'live' ? 'live' : 'demo',
        scenario: weatherMode === 'scenario' ? scenario : undefined,
        customWeather: weatherMode === 'custom' ? customWeather : undefined,
        saveRecord: true,
      };
      const res = await api.post('/predictions/analyze', payload);
      setResult(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (locationId && cropId && !result) {
      runAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationId, cropId]);

  const pred = result?.prediction;
  const w = result?.weather;

  return (
    <DashboardLayout
      title={lang === 'hi' ? 'AI कटाई-उपरांत सुखाने जोखिम पूर्वानुमान' : 'AI Drying Risk Intelligence'}
      subtitle={
        lang === 'hi'
          ? 'फसल मानक, मौसम और पारदर्शी नियम/ML मॉडल द्वारा सुखाने की उपयुक्तता का आकलन'
          : 'Transparent rule-baseline & Scikit-learn weather drying suitability pipeline'
      }
    >
      {error && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Control Form */}
        <form
          onSubmit={runAnalysis}
          className="lg:col-span-5 rounded-3xl border border-emerald-800/60 bg-forest-900/85 p-6 space-y-5"
        >
          <div className="flex items-center gap-2 text-gold-400 text-xs font-bold uppercase tracking-wider">
            <Sliders className="h-4 w-4" />
            <span>{lang === 'hi' ? 'विश्लेषण पैरामीटर चुनें' : 'Assessment Parameters'}</span>
          </div>

          <div>
            <label className="block text-xs font-medium text-sage-200 mb-1.5">
              {lang === 'hi' ? 'ग्राम / स्थान चुनें' : 'Select Monitored Village'}
            </label>
            <select
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3.5 py-2.5 text-sm text-white focus:border-gold-400 focus:outline-none"
            >
              {locations.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.village} ({l.block}, {l.district})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-sage-200 mb-1.5">
              {lang === 'hi' ? 'फसल चुनें' : 'Select Crop'}
            </label>
            <select
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3.5 py-2.5 text-sm text-white focus:border-gold-400 focus:outline-none"
            >
              {crops.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.nameHi}) — Max Safe RH {c.riskThresholds?.maxSafeHumidity}%
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-sage-200 mb-2">
              {lang === 'hi' ? 'मौसम स्रोत मोड' : 'Weather Input Mode'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'scenario', label: 'Demo Scenarios' },
                { id: 'live', label: 'Live Weather API' },
                { id: 'custom', label: 'Custom Sliders' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setWeatherMode(m.id)}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                    weatherMode === m.id
                      ? 'border-gold-400 bg-gold-400 text-forest-950'
                      : 'border-emerald-800 bg-forest-950 text-sage-200 hover:border-emerald-600'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {weatherMode === 'scenario' && (
            <div className="space-y-2">
              <label className="block text-xs font-medium text-sage-200">
                Select Demonstration Scenario
              </label>
              {[
                { id: 'favourable', title: 'Scenario 1: Favourable Sun Drying (Low Risk)' },
                { id: 'moderate', title: 'Scenario 2: Moderate Humidity & Clouds (Medium Risk)' },
                { id: 'high_risk', title: 'Scenario 3: High Humidity & Rain Risk (High Risk)' },
              ].map((sc) => (
                <label
                  key={sc.id}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs cursor-pointer transition ${
                    scenario === sc.id
                      ? 'border-gold-400/70 bg-forest-800 text-white'
                      : 'border-emerald-900 bg-forest-950/60 text-sage-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="scenario"
                    checked={scenario === sc.id}
                    onChange={() => setScenario(sc.id)}
                    className="accent-gold-400"
                  />
                  <span>{sc.title}</span>
                </label>
              ))}
            </div>
          )}

          {weatherMode === 'custom' && (
            <div className="space-y-3 rounded-2xl border border-emerald-800/70 bg-forest-950/70 p-4 text-xs">
              {[
                { key: 'temperature', label: 'Temperature (°C)', min: 12, max: 44, step: 0.5 },
                { key: 'humidity', label: 'Relative Humidity (%)', min: 20, max: 98, step: 1 },
                { key: 'rainProbability', label: 'Rain Probability (%)', min: 0, max: 100, step: 1 },
                { key: 'expectedRainfall', label: 'Expected Rainfall (mm)', min: 0, max: 35, step: 0.5 },
                { key: 'windSpeed', label: 'Wind Speed (km/h)', min: 1, max: 25, step: 0.5 },
              ].map((f) => (
                <div key={f.key}>
                  <div className="flex justify-between text-sage-200 mb-1">
                    <span>{f.label}</span>
                    <span className="font-bold text-gold-400">{customWeather[f.key]}</span>
                  </div>
                  <input
                    type="range"
                    min={f.min}
                    max={f.max}
                    step={f.step}
                    value={customWeather[f.key]}
                    onChange={(e) =>
                      setCustomWeather({ ...customWeather, [f.key]: Number(e.target.value) })
                    }
                    className="w-full accent-gold-400"
                  />
                </div>
              ))}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-gold-400 py-3 text-sm font-bold text-forest-950 hover:bg-gold-300 disabled:opacity-60 transition"
          >
            {loading
              ? lang === 'hi'
                ? 'विश्लेषण हो रहा है...'
                : 'Running Prediction...'
              : lang === 'hi'
              ? 'AI जोखिम विश्लेषण चलाएं'
              : 'Run AI Drying Risk Analysis'}
          </button>
        </form>

        {/* Right Output Panel */}
        <div className="lg:col-span-7 space-y-5">
          {pred && (
            <>
              <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/85 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <RiskBadge level={pred.riskLevel} score={pred.riskScore} />
                  <div className="flex flex-wrap items-center gap-2">
                    <DataSourceBadge isLive={w?.isLive} source={w?.source} />
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-700 bg-forest-950 px-3 py-0.5 text-[11px] text-sage-200">
                      <Cpu className="h-3 w-3 text-gold-400" />
                      <span>
                        {pred.engineUsed === 'scikit_learn_hybrid'
                          ? 'Scikit-learn ML + Rule Baseline'
                          : 'Transparent Rule-Based Baseline'}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Risk Score Bar */}
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-sage-300">Weather Drying Risk Score</span>
                    <span className="font-bold text-white">{pred.riskScore} / 100</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-forest-950">
                    <div
                      className={`h-full transition-all duration-500 ${
                        pred.riskLevel === 'HIGH'
                          ? 'bg-rose-500'
                          : pred.riskLevel === 'MEDIUM'
                          ? 'bg-amber-400'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, pred.riskScore)}%` }}
                    />
                  </div>
                </div>

                {/* Weather Metrics Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center text-xs">
                  <div className="rounded-xl bg-forest-950/70 p-2.5">
                    <div className="text-sage-400">Temp</div>
                    <div className="font-bold text-white mt-0.5">{w?.temperature} °C</div>
                  </div>
                  <div className="rounded-xl bg-forest-950/70 p-2.5">
                    <div className="text-sage-400">Humidity</div>
                    <div className="font-bold text-white mt-0.5">{w?.humidity}%</div>
                  </div>
                  <div className="rounded-xl bg-forest-950/70 p-2.5">
                    <div className="text-sage-400">Rain Prob</div>
                    <div className="font-bold text-white mt-0.5">{w?.rainProbability}%</div>
                  </div>
                  <div className="rounded-xl bg-forest-950/70 p-2.5">
                    <div className="text-sage-400">Rainfall</div>
                    <div className="font-bold text-white mt-0.5">{w?.expectedRainfall} mm</div>
                  </div>
                  <div className="rounded-xl bg-forest-950/70 p-2.5">
                    <div className="text-sage-400">Wind</div>
                    <div className="font-bold text-white mt-0.5">{w?.windSpeed} km/h</div>
                  </div>
                </div>

                {/* Explanation */}
                <div className="rounded-2xl border border-emerald-800/50 bg-forest-950/60 p-4 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-gold-400">
                    {lang === 'hi' ? 'जोखिम व्याख्या' : 'Risk Explanation'}
                  </div>
                  <p className="text-sm text-white leading-relaxed">
                    {lang === 'hi' ? pred.explanationHi : pred.explanation}
                  </p>
                </div>

                {/* Contributing Factors */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-sage-300 mb-2.5">
                    {lang === 'hi' ? 'प्रमुख योगदान कारक' : 'Contributing Weather Factors'}
                  </h3>
                  <div className="space-y-2">
                    {(pred.contributingFactors || []).map((f, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl border border-emerald-900 bg-forest-950/50 px-3.5 py-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-white">{f.factor}</span>
                          <span className="ml-2 text-sage-300">({f.value})</span>
                        </div>
                        <span
                          className={`font-bold ${
                            f.impact_points >= 20
                              ? 'text-rose-400'
                              : f.impact_points > 5
                              ? 'text-amber-300'
                              : 'text-emerald-400'
                          }`}
                        >
                          {f.impact_points > 0 ? `+${f.impact_points}` : f.impact_points} pts
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Practical Precautions */}
                <div className="rounded-2xl border border-emerald-700/50 bg-forest-800/50 p-4 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-gold-400">
                    {lang === 'hi'
                      ? 'किसानों के लिए व्यावहारिक सावधानियाँ (हिंदी / English)'
                      : 'Practical Low-Cost Precautions'}
                  </div>
                  <ul className="space-y-1.5 text-xs text-sage-100">
                    {(lang === 'hi' ? pred.recommendationsHi : pred.recommendations)?.map(
                      (rec, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
                          <span>{rec}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                {/* Scientific Disclaimer */}
                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-[11px] text-amber-200">
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{lang === 'hi' ? pred.disclaimerHi : pred.disclaimer}</span>
                </div>
              </div>
            </>
          )}

          {/* ML Model Transparency Card */}
          <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/70 p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-gold-400">
              <BarChart2 className="h-4 w-4" />
              <span>AI / ML Pipeline Transparency & Evaluation Status</span>
            </div>
            {mlMetrics?.test_metrics ? (
              <div className="text-xs text-sage-200 space-y-1">
                <div>
                  Selected Model: <strong className="text-white">{mlMetrics.selected_model}</strong> ·
                  Test Accuracy:{' '}
                  <strong className="text-emerald-300">
                    {(mlMetrics.test_metrics.accuracy * 100).toFixed(1)}%
                  </strong>{' '}
                  · Macro F1:{' '}
                  <strong className="text-emerald-300">
                    {(mlMetrics.test_metrics.macro_f1 * 100).toFixed(1)}%
                  </strong>
                </div>
                <p className="text-[11px] text-sage-400">{mlMetrics.evaluation_disclaimer}</p>
              </div>
            ) : (
              <div className="flex items-start gap-2 text-xs text-sage-300">
                <AlertCircle className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
                <span>
                  {mlMetrics?.message ||
                    'Transparent Rule-Based Baseline is active. Train ml-service/training/train_model.py to view held-out Scikit-learn evaluation metrics.'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
