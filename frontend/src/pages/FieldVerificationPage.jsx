import React, { useEffect, useState } from 'react';
import { ClipboardCheck, PlusCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function FieldVerificationPage() {
  const { isOfficer } = useAuth();
  const { lang } = useLanguage();
  const [locations, setLocations] = useState([]);
  const [crops, setCrops] = useState([]);
  const [reports, setReports] = useState([]);
  const [form, setForm] = useState({
    locationId: '',
    cropId: '',
    observationDate: new Date().toISOString().split('T')[0],
    dryingConditionsObserved: 'Partially Affected',
    rainfallAffectedDrying: false,
    notes: '',
    verificationStatus: 'Pending',
  });
  const [error, setError] = useState('');

  const loadAll = async () => {
    const [lRes, cRes, rRes] = await Promise.all([
      api.get('/locations'),
      api.get('/crops'),
      api.get('/field-reports'),
    ]);
    const locs = lRes.data.locations || [];
    const crps = cRes.data.crops || [];
    setLocations(locs);
    setCrops(crps);
    setReports(rRes.data.reports || []);
    if (locs.length && !form.locationId) setForm((f) => ({ ...f, locationId: locs[0]._id }));
    if (crps.length && !form.cropId) setForm((f) => ({ ...f, cropId: crps[0]._id }));
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitReport = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/field-reports', form);
      setForm({ ...form, notes: '' });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateStatus = async (id, verificationStatus) => {
    await api.put(`/field-reports/${id}`, { verificationStatus });
    await loadAll();
  };

  return (
    <DashboardLayout
      title={lang === 'hi' ? 'फील्ड निरीक्षण व सत्यापन' : 'Field Verification & Ground Truth'}
      subtitle="Record ground-level drying observations to validate and continuously improve weather advisories"
    >
      {error && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {isOfficer && (
          <form
            onSubmit={submitReport}
            className="lg:col-span-4 rounded-3xl border border-emerald-800/60 bg-forest-900/85 p-6 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-400">
              <PlusCircle className="h-4 w-4" />
              <span>Record Field Observation</span>
            </div>

            <div>
              <label className="block text-xs text-sage-200 mb-1">Village Location</label>
              <select
                value={form.locationId}
                onChange={(e) => setForm({ ...form, locationId: e.target.value })}
                className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
              >
                {locations.map((l) => (
                  <option key={l._id} value={l._id}>
                    {l.village}, {l.district}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-sage-200 mb-1">Crop</label>
              <select
                value={form.cropId}
                onChange={(e) => setForm({ ...form, cropId: e.target.value })}
                className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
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
                <label className="block text-xs text-sage-200 mb-1">Observation Date</label>
                <input
                  type="date"
                  value={form.observationDate}
                  onChange={(e) => setForm({ ...form, observationDate: e.target.value })}
                  className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-sage-200 mb-1">Observed Condition</label>
                <select
                  value={form.dryingConditionsObserved}
                  onChange={(e) => setForm({ ...form, dryingConditionsObserved: e.target.value })}
                  className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
                >
                  <option value="Favourable">Favourable</option>
                  <option value="Partially Affected">Partially Affected</option>
                  <option value="Unsuitable / Wet">Unsuitable / Wet</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-sage-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.rainfallAffectedDrying}
                onChange={(e) => setForm({ ...form, rainfallAffectedDrying: e.target.checked })}
                className="accent-gold-400"
              />
              <span>Rainfall affected open-air drying</span>
            </label>

            <div>
              <label className="block text-xs text-sage-200 mb-1">Field Inspection Notes</label>
              <textarea
                rows="3"
                required
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Describe grain drying surface, tarpaulin use, or rain impact..."
                className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-gold-400 py-2.5 text-xs font-bold text-forest-950 hover:bg-gold-300 transition"
            >
              Submit Field Report
            </button>
          </form>
        )}

        <div className={`${isOfficer ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-4`}>
          <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-6 space-y-4">
            <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-gold-400" />
              <span>Field Observation Logs ({reports.length})</span>
            </h3>

            <div className="space-y-3">
              {reports.map((r) => (
                <div
                  key={r._id}
                  className="rounded-2xl border border-emerald-800/60 bg-forest-950/60 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-white">{r.locationName}</span>
                      <span className="ml-2 text-xs text-gold-400">· {r.cropName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="rounded-full border border-emerald-800 bg-forest-900 px-2.5 py-0.5 text-sage-200">
                        {r.dryingConditionsObserved}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          r.verificationStatus === 'Verified'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : r.verificationStatus === 'Action Needed'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {r.verificationStatus}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-sage-200">{r.notes}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-sage-400 pt-1">
                    <span>
                      Date: {String(r.observationDate).split('T')[0]} · Rain Impact:{' '}
                      {r.rainfallAffectedDrying ? 'Yes' : 'No'} · Officer: {r.officerName}
                    </span>
                    {isOfficer && (
                      <div className="flex gap-2">
                        {['Verified', 'Action Needed'].map((st) => (
                          <button
                            key={st}
                            onClick={() => updateStatus(r._id, st)}
                            className="rounded-full border border-emerald-700 px-2.5 py-0.5 text-[11px] text-sage-200 hover:bg-forest-800"
                          >
                            Mark {st}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
