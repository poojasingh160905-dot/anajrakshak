import React, { useEffect, useState } from 'react';
import { Wheat, Edit3, CheckCircle2, BookOpen } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function CropsPage() {
  const { isAdmin } = useAuth();
  const { lang } = useLanguage();
  const [crops, setCrops] = useState([]);
  const [editing, setEditing] = useState(null);
  const [savedMsg, setSavedMsg] = useState('');

  const loadCrops = async () => {
    const res = await api.get('/crops');
    setCrops(res.data.crops || []);
  };

  useEffect(() => {
    loadCrops();
  }, []);

  const saveThresholds = async (e) => {
    e.preventDefault();
    await api.put(`/crops/${editing._id}`, {
      riskThresholds: editing.riskThresholds,
      recommendedMoistureInfo: editing.recommendedMoistureInfo,
    });
    setEditing(null);
    setSavedMsg('Updated configurable crop thresholds successfully.');
    await loadCrops();
    setTimeout(() => setSavedMsg(''), 3000);
  };

  return (
    <DashboardLayout
      title={lang === 'hi' ? 'फसल प्रोफाइल व सुखाने के मानक' : 'Crop Profiles & Configurable Thresholds'}
      subtitle="Post-harvest drying conditions, cited moisture references, and admin-configurable risk thresholds"
    >
      {savedMsg && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          {savedMsg}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {crops.map((crop) => (
          <div
            key={crop._id}
            className="rounded-3xl border border-emerald-800/60 bg-forest-900/85 p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-400">
                  <Wheat className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-2xl font-bold text-white">
                    {crop.name} <span className="text-gold-400 text-lg">({crop.nameHi})</span>
                  </h3>
                  <div className="text-xs text-sage-300">Season: {crop.season}</div>
                </div>
              </div>
              {isAdmin && (
                <button
                  onClick={() => setEditing(JSON.parse(JSON.stringify(crop)))}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-700 px-3 py-1 text-xs text-gold-300 hover:bg-forest-800"
                >
                  <Edit3 className="h-3 w-3" />
                  <span>Edit Thresholds</span>
                </button>
              )}
            </div>

            <div className="text-xs text-sage-200 leading-relaxed">
              <strong className="text-white block mb-1">Suitable Drying Conditions:</strong>
              {lang === 'hi' ? crop.suitableDryingConditionsHi : crop.suitableDryingConditions}
            </div>

            <div className="rounded-2xl border border-emerald-800/50 bg-forest-950/60 p-3.5 text-xs space-y-1">
              <div className="font-semibold text-gold-300">{crop.recommendedMoistureInfo}</div>
              <div className="flex items-center gap-1.5 text-[11px] text-sage-400">
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>Ref: {crop.moistureReference}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-xl bg-forest-950/70 p-2">
                <div className="text-sage-400">Max Safe RH</div>
                <div className="font-bold text-white">{crop.riskThresholds?.maxSafeHumidity}%</div>
              </div>
              <div className="rounded-xl bg-forest-950/70 p-2">
                <div className="text-sage-400">Ideal Temp</div>
                <div className="font-bold text-white">
                  {crop.riskThresholds?.idealTempMin}–{crop.riskThresholds?.idealTempMax}°C
                </div>
              </div>
              <div className="rounded-xl bg-forest-950/70 p-2">
                <div className="text-sage-400">High Rain Cutoff</div>
                <div className="font-bold text-white">{crop.riskThresholds?.rainProbHigh}%</div>
              </div>
            </div>

            <ul className="space-y-1.5 text-xs text-sage-200 pt-1">
              {(lang === 'hi' ? crop.precautionsHi : crop.precautions)?.map((p, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-gold-400 shrink-0 mt-0.5" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Admin Edit Thresholds Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={saveThresholds}
            className="w-full max-w-md rounded-3xl border border-emerald-700 bg-forest-900 p-6 space-y-4"
          >
            <h3 className="font-serif text-xl font-bold text-white">
              Configure Thresholds — {editing.name}
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {[
                { key: 'idealTempMin', label: 'Ideal Temp Min (°C)' },
                { key: 'idealTempMax', label: 'Ideal Temp Max (°C)' },
                { key: 'maxSafeHumidity', label: 'Max Safe Humidity (%)' },
                { key: 'rainProbCaution', label: 'Rain Caution (%)' },
                { key: 'rainProbHigh', label: 'Rain High Risk (%)' },
                { key: 'minWindSpeed', label: 'Min Wind (km/h)' },
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-sage-300 mb-1">{f.label}</label>
                  <input
                    type="number"
                    value={editing.riskThresholds[f.key]}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        riskThresholds: {
                          ...editing.riskThresholds,
                          [f.key]: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-white"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-emerald-700 px-4 py-2 text-xs text-sage-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-gold-400 px-5 py-2 text-xs font-bold text-forest-950"
              >
                Save Thresholds
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
