import React, { useEffect, useState } from 'react';
import { MapPin, Plus, Trash2, CloudSun } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { RiskBadge } from '../components/RiskBadge';

export default function LocationsPage() {
  const { isAdmin } = useAuth();
  const [locations, setLocations] = useState([]);
  const [filterDistrict, setFilterDistrict] = useState('ALL');
  const [weatherModal, setWeatherModal] = useState(null);
  const [form, setForm] = useState({
    state: 'Madhya Pradesh',
    district: 'Bhopal',
    block: '',
    village: '',
    latitude: '23.259',
    longitude: '77.412',
    notes: '',
  });
  const [error, setError] = useState('');

  const loadLocations = async () => {
    const res = await api.get('/locations');
    setLocations(res.data.locations || []);
  };

  useEffect(() => {
    loadLocations();
  }, []);

  const districts = ['ALL', ...new Set(locations.map((l) => l.district))];
  const visible = locations.filter((l) => filterDistrict === 'ALL' || l.district === filterDistrict);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/locations', { ...form, isDemo: false });
      setForm({ ...form, block: '', village: '', notes: '' });
      await loadLocations();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/locations/${id}`);
    await loadLocations();
  };

  const checkLiveWeather = async (loc) => {
    const res = await api.get(`/locations/${loc._id}/weather`);
    setWeatherModal(res.data);
  };

  return (
    <DashboardLayout
      title="Location Management"
      subtitle="Hierarchical State -> District -> Block -> Village registry (Madhya Pradesh demo region & expandable nationwide)"
    >
      {error && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* District Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {districts.map((d) => (
          <button
            key={d}
            onClick={() => setFilterDistrict(d)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition ${
              filterDistrict === d
                ? 'bg-gold-400 text-forest-950 border-gold-400'
                : 'bg-forest-900 text-sage-200 border-emerald-800'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Location Cards */}
        <div className={`${isAdmin ? 'lg:col-span-8' : 'lg:col-span-12'} grid gap-4 sm:grid-cols-2`}>
          {visible.map((loc) => (
            <div
              key={loc._id}
              className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-gold-400">
                      {loc.state} · {loc.district}
                    </div>
                    <h3 className="font-serif text-xl font-bold text-white mt-0.5">
                      {loc.village}
                    </h3>
                    <div className="text-xs text-sage-300">Block: {loc.block}</div>
                  </div>
                  <RiskBadge level={loc.latestPrediction?.riskLevel || 'LOW'} size="sm" />
                </div>
                {loc.notes && <p className="text-xs text-sage-300 mt-2">{loc.notes}</p>}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-emerald-900">
                <button
                  onClick={() => checkLiveWeather(loc)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-400 hover:underline"
                >
                  <CloudSun className="h-3.5 w-3.5" />
                  <span>Check Weather</span>
                </button>
                {isAdmin && (
                  <button
                    onClick={() => handleDelete(loc._id)}
                    className="text-rose-400 hover:text-rose-300 p-1"
                    title="Delete Location"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Admin Add Location Form */}
        {isAdmin && (
          <form
            onSubmit={handleAdd}
            className="lg:col-span-4 rounded-3xl border border-emerald-800/60 bg-forest-900/85 p-6 space-y-3.5 h-fit"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-400">
              <Plus className="h-4 w-4" />
              <span>Add New Village / Location</span>
            </div>

            {[
              { key: 'state', label: 'State' },
              { key: 'district', label: 'District' },
              { key: 'block', label: 'Block / Tehsil' },
              { key: 'village', label: 'Village Name' },
              { key: 'latitude', label: 'Latitude' },
              { key: 'longitude', label: 'Longitude' },
              { key: 'notes', label: 'Notes (optional)' },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-[11px] text-sage-300 mb-1">{f.label}</label>
                <input
                  type="text"
                  required={f.key !== 'notes'}
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
                />
              </div>
            ))}

            <button
              type="submit"
              className="w-full rounded-full bg-gold-400 py-2.5 text-xs font-bold text-forest-950 hover:bg-gold-300 transition"
            >
              Add Monitored Location
            </button>
          </form>
        )}
      </div>

      {/* Weather Quick Modal */}
      {weatherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-3xl border border-emerald-700 bg-forest-900 p-6 space-y-3">
            <div className="flex items-center gap-2 text-gold-400 text-xs font-bold">
              <MapPin className="h-4 w-4" />
              <span>{weatherModal.location?.village}, {weatherModal.location?.district}</span>
            </div>
            <div className="text-sm font-semibold text-white">
              Source: {weatherModal.weather?.isLive ? 'Live Open-Meteo API' : 'Demonstration Data'}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-forest-950 p-3">Temp: {weatherModal.weather?.temperature} °C</div>
              <div className="rounded-xl bg-forest-950 p-3">Humidity: {weatherModal.weather?.humidity}%</div>
              <div className="rounded-xl bg-forest-950 p-3">Rain Prob: {weatherModal.weather?.rainProbability}%</div>
              <div className="rounded-xl bg-forest-950 p-3">Wind: {weatherModal.weather?.windSpeed} km/h</div>
            </div>
            <button
              onClick={() => setWeatherModal(null)}
              className="w-full rounded-full bg-gold-400 py-2 text-xs font-bold text-forest-950"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
