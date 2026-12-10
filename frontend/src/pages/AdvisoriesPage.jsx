import React, { useEffect, useState } from 'react';
import { FileText, Printer, Download, PlusCircle, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { RiskBadge } from '../components/RiskBadge';
import { downloadAdvisoryPDF } from '../utils/pdfExport';

export default function AdvisoriesPage() {
  const { isOfficer } = useAuth();
  const { lang, t } = useLanguage();

  const [locations, setLocations] = useState([]);
  const [crops, setCrops] = useState([]);
  const [advisories, setAdvisories] = useState([]);
  const [selectedAdv, setSelectedAdv] = useState(null);
  const [printLang, setPrintLang] = useState('bilingual'); // 'en' | 'hi' | 'bilingual'

  const [form, setForm] = useState({
    locationId: '',
    cropId: '',
    weatherMode: 'demo',
    scenario: 'high_risk',
  });
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [lRes, cRes, aRes] = await Promise.all([
        api.get('/locations'),
        api.get('/crops'),
        api.get('/advisories'),
      ]);
      const locs = lRes.data.locations || [];
      const crps = cRes.data.crops || [];
      const advs = aRes.data.advisories || [];
      setLocations(locs);
      setCrops(crps);
      setAdvisories(advs);
      if (locs.length && !form.locationId) {
        setForm((f) => ({ ...f, locationId: locs[2]?._id || locs[0]._id }));
      }
      if (crps.length && !form.cropId) {
        setForm((f) => ({ ...f, cropId: crps[0]._id }));
      }
      if (advs.length && !selectedAdv) {
        setSelectedAdv(advs[0]);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setError('');
    try {
      const res = await api.post('/advisories/generate', {
        locationId: form.locationId,
        cropId: form.cropId,
        weatherMode: form.weatherMode,
        scenario: form.weatherMode === 'demo' ? form.scenario : undefined,
        languageOption: printLang,
      });
      setAdvisories((prev) => [res.data.advisory, ...prev]);
      setSelectedAdv(res.data.advisory);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <DashboardLayout
      title={lang === 'hi' ? 'ग्राम-वार सलाह निर्माण व प्रिंट' : 'Village-Wise Advisory Generator'}
      subtitle={
        lang === 'hi'
          ? 'बिना स्मार्टफोन वाले किसानों के लिए हिंदी व अंग्रेजी में प्रिंट करने योग्य ग्राम सूचना'
          : 'Generate bilingual printable village advisories & PDFs for non-smartphone farmer outreach'
      }
    >
      {error && (
        <div className="no-print rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Generator + History */}
        <div className="no-print lg:col-span-5 space-y-6">
          {isOfficer ? (
            <form
              onSubmit={handleGenerate}
              className="rounded-3xl border border-emerald-800/60 bg-forest-900/85 p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-400">
                <PlusCircle className="h-4 w-4" />
                <span>{t('generateAdvisory')}</span>
              </div>

              <div>
                <label className="block text-xs text-sage-200 mb-1">Village</label>
                <select
                  value={form.locationId}
                  onChange={(e) => setForm({ ...form, locationId: e.target.value })}
                  className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2.5 text-sm text-white"
                >
                  {locations.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.village} ({l.block}, {l.district})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-sage-200 mb-1">Crop</label>
                <select
                  value={form.cropId}
                  onChange={(e) => setForm({ ...form, cropId: e.target.value })}
                  className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2.5 text-sm text-white"
                >
                  {crops.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.nameHi})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-sage-200 mb-1">Weather Source</label>
                  <select
                    value={form.weatherMode === 'live' ? 'live' : form.scenario}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v === 'live') setForm({ ...form, weatherMode: 'live' });
                      else setForm({ ...form, weatherMode: 'demo', scenario: v });
                    }}
                    className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
                  >
                    <option value="live">Live Weather API</option>
                    <option value="favourable">Demo: Favourable</option>
                    <option value="moderate">Demo: Moderate</option>
                    <option value="high_risk">Demo: High Risk</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-sage-200 mb-1">Notice Language</label>
                  <select
                    value={printLang}
                    onChange={(e) => setPrintLang(e.target.value)}
                    className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
                  >
                    <option value="bilingual">Bilingual (EN + हिंदी)</option>
                    <option value="hi">Hindi Only (हिंदी)</option>
                    <option value="en">English Only</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={generating}
                className="w-full rounded-full bg-gold-400 py-3 text-xs font-bold text-forest-950 hover:bg-gold-300 transition"
              >
                {generating ? 'Generating Advisory...' : t('generateAdvisory')}
              </button>
            </form>
          ) : (
            <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/70 p-5 text-xs text-sage-300">
              Viewer accounts can inspect, print, and download existing village advisories. Sign in as an Agricultural Officer or Administrator to issue new advisories.
            </div>
          )}

          {/* Advisory List */}
          <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-5 space-y-3">
            <h3 className="font-serif text-base font-bold text-white flex items-center gap-2">
              <FileText className="h-4 w-4 text-gold-400" />
              <span>Issued Village Advisories ({advisories.length})</span>
            </h3>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {advisories.map((adv) => (
                <button
                  key={adv._id}
                  onClick={() => setSelectedAdv(adv)}
                  className={`w-full text-left rounded-2xl border p-3.5 transition ${
                    selectedAdv?._id === adv._id
                      ? 'border-gold-400 bg-forest-800'
                      : 'border-emerald-900 bg-forest-950/60 hover:border-emerald-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">
                      {adv.villageName}, {adv.district}
                    </span>
                    <RiskBadge level={adv.riskLevel} size="sm" />
                  </div>
                  <div className="text-[11px] text-sage-300 mt-1">
                    {adv.cropName} ({adv.cropNameHi}) · {adv.advisoryCode}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Official Printable A4 Notice Preview */}
        <div className="lg:col-span-7 space-y-4">
          {selectedAdv && (
            <>
              <div className="no-print flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {['bilingual', 'hi', 'en'].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setPrintLang(opt)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                        printLang === opt
                          ? 'bg-gold-400 text-forest-950 border-gold-400'
                          : 'bg-forest-900 text-sage-200 border-emerald-800'
                      }`}
                    >
                      {opt === 'bilingual' ? 'EN + हिंदी' : opt === 'hi' ? 'हिंदी' : 'English'}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-forest-950 hover:bg-emerald-400 transition"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>{t('printAdvisory')}</span>
                  </button>
                  <button
                    onClick={() => downloadAdvisoryPDF(selectedAdv)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gold-400 px-4 py-2 text-xs font-bold text-forest-950 hover:bg-gold-300 transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{t('downloadPdf')}</span>
                  </button>
                </div>
              </div>

              {/* Clean Printable White Sheet */}
              <div className="print-only-sheet rounded-3xl border-2 border-emerald-700 bg-white text-gray-900 p-7 sm:p-8 shadow-2xl space-y-5">
                <div className="border-b-2 border-emerald-800 pb-4 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-800">
                      AnajRakshak · Post-Harvest Weather Intelligence Notice
                    </div>
                    <h2 className="font-serif text-2xl font-bold text-gray-900 mt-1">
                      {printLang === 'hi'
                        ? 'ग्राम-वार कटाई-उपरांत फसल सुरक्षा सलाह'
                        : 'Village-Wise Post-Harvest Crop Drying Advisory'}
                    </h2>
                  </div>
                  <div className="text-right text-xs text-gray-600">
                    <div>
                      <strong>ID:</strong> {selectedAdv.advisoryCode}
                    </div>
                    <div>
                      <strong>Date:</strong> {String(selectedAdv.createdAt).split('T')[0]}
                    </div>
                  </div>
                </div>

                {/* Village & Crop Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs">
                  <div>
                    <div className="text-gray-500">Village / ग्राम</div>
                    <div className="font-bold text-gray-900 text-sm">{selectedAdv.villageName}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Block & District</div>
                    <div className="font-bold text-gray-900 text-sm">
                      {selectedAdv.block}, {selectedAdv.district}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500">Crop / फसल</div>
                    <div className="font-bold text-gray-900 text-sm">
                      {selectedAdv.cropName} ({selectedAdv.cropNameHi})
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500">Risk Tier / जोखिम स्तर</div>
                    <div
                      className={`inline-block mt-0.5 rounded-full px-2.5 py-0.5 text-xs font-bold text-white ${
                        selectedAdv.riskLevel === 'HIGH'
                          ? 'bg-red-600'
                          : selectedAdv.riskLevel === 'MEDIUM'
                          ? 'bg-amber-600'
                          : 'bg-emerald-700'
                      }`}
                    >
                      {selectedAdv.riskLevel} ({selectedAdv.riskScore}/100)
                    </div>
                  </div>
                </div>

                {/* Weather Summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs border border-gray-200 rounded-xl p-3">
                  <div>
                    <span className="text-gray-500">Temp:</span>{' '}
                    <strong>{selectedAdv.weatherSummary?.temperature}°C</strong>
                  </div>
                  <div>
                    <span className="text-gray-500">Humidity:</span>{' '}
                    <strong>{selectedAdv.weatherSummary?.humidity}%</strong>
                  </div>
                  <div>
                    <span className="text-gray-500">Rain Prob:</span>{' '}
                    <strong>{selectedAdv.weatherSummary?.rainProbability}%</strong>
                  </div>
                  <div>
                    <span className="text-gray-500">Wind:</span>{' '}
                    <strong>{selectedAdv.weatherSummary?.windSpeed} km/h</strong>
                  </div>
                </div>

                {/* English Section */}
                {(printLang === 'en' || printLang === 'bilingual') && (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-gray-800">
                      <strong className="text-amber-900 block mb-1">Weather Warning:</strong>
                      {selectedAdv.warningsEn}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-2">
                        Precautionary Recommendations (English):
                      </h4>
                      <ul className="space-y-1.5 text-xs text-gray-800">
                        {(selectedAdv.recommendationsEn || []).map((r, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Hindi Section */}
                {(printLang === 'hi' || printLang === 'bilingual') && (
                  <div className="space-y-3 pt-2 border-t border-gray-200">
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-gray-800">
                      <strong className="text-emerald-900 block mb-1">मौसम चेतावनी (हिंदी):</strong>
                      {selectedAdv.warningsHi}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-2">
                        किसानों के लिए प्रमुख सावधानियाँ (हिंदी):
                      </h4>
                      <ul className="space-y-1.5 text-xs text-gray-800">
                        {(selectedAdv.recommendationsHi || []).map((r, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Footer Signature */}
                <div className="pt-4 border-t border-gray-300 flex flex-wrap items-center justify-between gap-3 text-[11px] text-gray-600">
                  <div>
                    Issued By: <strong className="text-gray-900">{selectedAdv.officerName}</strong>
                  </div>
                  <div>
                    Source:{' '}
                    {selectedAdv.isDemo
                      ? 'Demonstration Weather Data'
                      : 'Live Open-Meteo Weather Forecast'}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
