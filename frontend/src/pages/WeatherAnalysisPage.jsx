import React, { useEffect, useState } from 'react';
import { CloudSun, Droplets, Wind, CloudRain, Thermometer } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { DataSourceBadge } from '../components/RiskBadge';

export default function WeatherAnalysisPage() {
  const { lang } = useLanguage();
  const [locations, setLocations] = useState([]);
  const [locationId, setLocationId] = useState('');
  const [mode, setMode] = useState('auto'); // 'auto' | 'demo'
  const [scenario, setScenario] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/locations').then((res) => {
      const list = res.data.locations || [];
      setLocations(list);
      if (list.length) setLocationId(list[0]._id);
    });
  }, []);

  const fetchWeather = async (locId, selectedMode, selectedScenario) => {
    if (!locId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('locationId', locId);
      if (selectedMode === 'demo' || selectedScenario) {
        params.set('mode', 'demo');
        if (selectedScenario) params.set('scenario', selectedScenario);
      }
      const res = await api.get(`/weather/analyze?${params.toString()}`);
      setWeather(res.data.weather);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (locationId) {
      fetchWeather(locationId, mode, scenario);
    }
  }, [locationId, mode, scenario]);

  return (
    <DashboardLayout
      title={lang === 'hi' ? 'मौसम विश्लेषण और पूर्वानुमान' : 'Weather Analysis & 7-Day Forecast'}
      subtitle="Live Open-Meteo meteorological telemetry with clearly labelled demonstration scenarios"
    >
      {/* Controls */}
      <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/85 p-5 flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[220px]">
          <label className="block text-xs text-sage-300 mb-1.5">Village / Location</label>
          <select
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3.5 py-2.5 text-sm text-white"
          >
            {locations.map((l) => (
              <option key={l._id} value={l._id}>
                {l.village} — {l.block}, {l.district}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-sage-300 mb-1.5">Data Mode</label>
          <select
            value={scenario || mode}
            onChange={(e) => {
              const v = e.target.value;
              if (v === 'auto') {
                setMode('auto');
                setScenario('');
              } else {
                setMode('demo');
                setScenario(v);
              }
            }}
            className="rounded-xl border border-emerald-800 bg-forest-950 px-3.5 py-2.5 text-sm text-white"
          >
            <option value="auto">Live Open-Meteo API (Auto Fallback)</option>
            <option value="favourable">Demo Scenario 1: Favourable</option>
            <option value="moderate">Demo Scenario 2: Moderate Humidity</option>
            <option value="high_risk">Demo Scenario 3: High Rain Risk</option>
          </select>
        </div>

        {weather && <DataSourceBadge isLive={weather.isLive} source={weather.source} />}
      </div>

      {weather?.fallbackReason && (
        <div className="rounded-2xl border border-gold-400/40 bg-gold-400/10 px-4 py-3 text-xs text-gold-300">
          {weather.fallbackReason}
        </div>
      )}

      {loading ? (
        <div className="rounded-3xl border border-emerald-800/50 bg-forest-900/50 p-10 text-center text-sm text-sage-300">
          Fetching weather intelligence...
        </div>
      ) : (
        weather && (
          <>
            {/* Current Weather Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { icon: Thermometer, label: 'Temperature', val: `${weather.temperature} °C` },
                { icon: Droplets, label: 'Relative Humidity', val: `${weather.humidity}%` },
                { icon: CloudRain, label: 'Rain Probability', val: `${weather.rainProbability}%` },
                { icon: CloudSun, label: 'Expected Rainfall', val: `${weather.expectedRainfall} mm` },
                { icon: Wind, label: 'Wind Speed', val: `${weather.windSpeed} km/h` },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <div
                    key={m.label}
                    className="rounded-2xl border border-emerald-800/60 bg-forest-900/80 p-5"
                  >
                    <div className="flex items-center justify-between text-xs text-sage-300">
                      <span>{m.label}</span>
                      <Icon className="h-4 w-4 text-gold-400" />
                    </div>
                    <div className="mt-2 font-serif text-2xl font-bold text-white">{m.val}</div>
                  </div>
                );
              })}
            </div>

            {/* Forecast Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-6">
                <h3 className="font-serif text-lg font-bold text-white mb-4">
                  7-Day Temperature Range (°C)
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weather.forecast || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#16382b" />
                      <XAxis dataKey="date" stroke="#9cb8aa" fontSize={11} />
                      <YAxis stroke="#9cb8aa" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0b1c15',
                          borderColor: '#1f4d3b',
                          borderRadius: 12,
                        }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="tempMax" name="Max °C" stroke="#e5c158" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="tempMin" name="Min °C" stroke="#34d399" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-6">
                <h3 className="font-serif text-lg font-bold text-white mb-4">
                  Humidity (%) & Rain Probability (%) Forecast
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weather.forecast || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#16382b" />
                      <XAxis dataKey="date" stroke="#9cb8aa" fontSize={11} />
                      <YAxis stroke="#9cb8aa" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0b1c15',
                          borderColor: '#1f4d3b',
                          borderRadius: 12,
                        }}
                      />
                      <Legend />
                      <Bar dataKey="humidity" name="Humidity %" fill="#e5c158" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="rainProbability" name="Rain Prob %" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Forecast Table */}
            <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 overflow-x-auto p-6">
              <h3 className="font-serif text-lg font-bold text-white mb-4">Daily Forecast Breakdown</h3>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-emerald-800 text-sage-300">
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 pr-4">Condition</th>
                    <th className="py-2.5 pr-4">Temp Max/Min</th>
                    <th className="py-2.5 pr-4">Humidity</th>
                    <th className="py-2.5 pr-4">Rain Prob</th>
                    <th className="py-2.5 pr-4">Rain (mm)</th>
                    <th className="py-2.5">Wind</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-900/60">
                  {(weather.forecast || []).map((d) => (
                    <tr key={d.date} className="hover:bg-forest-800/40">
                      <td className="py-2.5 pr-4 font-semibold text-white">{d.date}</td>
                      <td className="py-2.5 pr-4 text-sage-200">{d.condition}</td>
                      <td className="py-2.5 pr-4 text-sage-200">
                        {d.tempMax}° / {d.tempMin}°C
                      </td>
                      <td className="py-2.5 pr-4 text-gold-300">{d.humidity}%</td>
                      <td className="py-2.5 pr-4 text-sky-300">{d.rainProbability}%</td>
                      <td className="py-2.5 pr-4 text-sage-200">{d.expectedRainfall} mm</td>
                      <td className="py-2.5 text-sage-200">{d.windSpeed} km/h</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )
      )}
    </DashboardLayout>
  );
}
