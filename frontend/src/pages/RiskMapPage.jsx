import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ZoomIn, ZoomOut, RotateCcw, FileText, FlaskConical } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { RiskBadge, DataSourceBadge } from '../components/RiskBadge';

export default function RiskMapPage() {
  const { lang } = useLanguage();
  const [locations, setLocations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    api.get('/locations').then((res) => {
      const list = res.data.locations || [];
      setLocations(list);
      if (list.length) setSelected(list[2] || list[0]);
    });
  }, []);

  // Project lat/lon bounds cleanly into SVG 800x480 canvas
  const lats = locations.map((l) => l.latitude);
  const lons = locations.map((l) => l.longitude);
  const minLat = lats.length ? Math.min(...lats) - 0.15 : 22.8;
  const maxLat = lats.length ? Math.max(...lats) + 0.15 : 23.9;
  const minLon = lons.length ? Math.min(...lons) - 0.25 : 76.5;
  const maxLon = lons.length ? Math.max(...lons) + 0.25 : 78.3;

  const projectPoint = (lat, lon) => {
    const x = 80 + ((lon - minLon) / Math.max(0.1, maxLon - minLon)) * 640;
    const y = 410 - ((lat - minLat) / Math.max(0.1, maxLat - minLat)) * 340;
    return { x, y };
  };

  const filtered = locations.filter((l) => {
    if (riskFilter === 'ALL') return true;
    const level = l.latestPrediction?.riskLevel || 'LOW';
    return level === riskFilter;
  });

  const pinColor = (level) => {
    if (level === 'HIGH') return '#ef4444';
    if (level === 'MEDIUM') return '#f59e0b';
    return '#22c55e';
  };

  return (
    <DashboardLayout
      title={lang === 'hi' ? 'इंटरेक्टिव ग्राम जोखिम मानचित्र' : 'Interactive Risk Map'}
      subtitle="Geospatial visualization of monitored villages across Bhopal, Sehore, Vidisha, and Raisen"
    >
      {/* Top Disclosure & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-400/35 bg-forest-900/80 px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-gold-300">
          <FlaskConical className="h-4 w-4 shrink-0" />
          <span>
            Demonstration & Monitored Locations — Markers show weather-based drying risk, not field moisture hardware sensors.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((f) => (
            <button
              key={f}
              onClick={() => setRiskFilter(f)}
              className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                riskFilter === f
                  ? 'bg-gold-400 text-forest-950 border-gold-400'
                  : 'bg-forest-950 text-sage-200 border-emerald-800'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Map Canvas */}
        <div className="lg:col-span-8 rounded-3xl border border-emerald-800/60 bg-forest-900/85 p-5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Low Risk
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Medium Risk
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-300">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> High Risk
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                className="rounded-lg border border-emerald-800 bg-forest-950 p-1.5 text-sage-200 hover:text-white"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
                className="rounded-lg border border-emerald-800 bg-forest-950 p-1.5 text-sage-200 hover:text-white"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="rounded-lg border border-emerald-800 bg-forest-950 p-1.5 text-sage-200 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-emerald-900 bg-[#071611]">
            <svg
              viewBox="0 0 800 480"
              className="w-full h-[380px] sm:h-[440px] transition-transform duration-300"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
            >
              {/* Coordinate Grid */}
              {[100, 200, 300, 400].map((y) => (
                <line key={`h-${y}`} x1="0" y1={y} x2="800" y2={y} stroke="#133126" strokeDasharray="4 4" />
              ))}
              {[160, 320, 480, 640].map((x) => (
                <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="480" stroke="#133126" strokeDasharray="4 4" />
              ))}

              {/* Stylized Madhya Pradesh Central Cluster Boundary */}
              <path
                d="M 110 130 Q 340 45 690 110 Q 745 250 670 390 Q 410 445 130 370 Q 75 245 110 130 Z"
                fill="#0e251c"
                stroke="#1f4d3b"
                strokeWidth="2"
              />
              <text x="400" y="38" textAnchor="middle" fill="#6d9281" fontSize="12" letterSpacing="3">
                CENTRAL MADHYA PRADESH DEMONSTRATION REGION
              </text>

              {/* Village Pins */}
              {filtered.map((loc) => {
                const { x, y } = projectPoint(loc.latitude, loc.longitude);
                const level = loc.latestPrediction?.riskLevel || 'LOW';
                const color = pinColor(level);
                const isSelected = selected?._id === loc._id;

                return (
                  <g
                    key={loc._id}
                    onClick={() => setSelected(loc)}
                    className="cursor-pointer"
                  >
                    {level === 'HIGH' && (
                      <circle cx={x} cy={y} r="18" fill={color} opacity="0.22">
                        <animate attributeName="r" values="12;24;12" dur="2.2s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.35;0.08;0.35" dur="2.2s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 11 : 8}
                      fill={color}
                      stroke="#ffffff"
                      strokeWidth={isSelected ? 3 : 1.5}
                    />
                    <rect
                      x={x - 48}
                      y={y + 13}
                      width="96"
                      height="20"
                      rx="6"
                      fill="#06110d"
                      opacity="0.88"
                    />
                    <text x={x} y={y + 26} textAnchor="middle" fill="#f4f7f4" fontSize="10" fontWeight="600">
                      {loc.village}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Selected Location Inspector */}
        <div className="lg:col-span-4 rounded-3xl border border-emerald-800/60 bg-forest-900/85 p-6 space-y-4">
          {selected ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-gold-400 font-semibold uppercase tracking-wider">
                    {selected.district} · {selected.block} Block
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-white mt-0.5">
                    {selected.village}
                  </h3>
                  <div className="text-[11px] text-sage-400">
                    {selected.latitude.toFixed(3)}°N, {selected.longitude.toFixed(3)}°E
                  </div>
                </div>
                <MapPin className="h-5 w-5 text-gold-400" />
              </div>

              <div className="flex flex-wrap gap-2">
                <RiskBadge
                  level={selected.latestPrediction?.riskLevel || 'LOW'}
                  score={selected.latestPrediction?.riskScore}
                />
                <DataSourceBadge source={selected.latestWeather?.source} />
              </div>

              {selected.latestWeather && (
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-forest-950/70 p-3">
                    <div className="text-sage-400">Temperature</div>
                    <div className="font-bold text-white text-sm mt-0.5">
                      {selected.latestWeather.temperature} °C
                    </div>
                  </div>
                  <div className="rounded-xl bg-forest-950/70 p-3">
                    <div className="text-sage-400">Humidity</div>
                    <div className="font-bold text-white text-sm mt-0.5">
                      {selected.latestWeather.humidity}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-forest-950/70 p-3">
                    <div className="text-sage-400">Rain Prob</div>
                    <div className="font-bold text-white text-sm mt-0.5">
                      {selected.latestWeather.rainProbability}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-forest-950/70 p-3">
                    <div className="text-sage-400">Wind Speed</div>
                    <div className="font-bold text-white text-sm mt-0.5">
                      {selected.latestWeather.windSpeed} km/h
                    </div>
                  </div>
                </div>
              )}

              {selected.latestPrediction && (
                <div className="rounded-2xl border border-emerald-800/60 bg-forest-950/60 p-4 text-xs text-sage-200 leading-relaxed">
                  <div className="font-bold text-gold-400 mb-1">
                    Crop Monitored: {selected.latestPrediction.cropName}
                  </div>
                  {lang === 'hi'
                    ? selected.latestPrediction.explanationHi
                    : selected.latestPrediction.explanation}
                </div>
              )}

              <Link
                to="/advisories"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gold-400 py-2.5 text-xs font-bold text-forest-950 hover:bg-gold-300 transition"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Generate Advisory for {selected.village}</span>
              </Link>
            </>
          ) : (
            <div className="text-xs text-sage-300">Click any village marker on the map to inspect details.</div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
