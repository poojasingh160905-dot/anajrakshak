import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  ShieldAlert,
  AlertTriangle,
  ShieldCheck,
  CloudSun,
  BellRing,
  FileText,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
  Legend,
} from 'recharts';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { RiskBadge, DataSourceBadge } from '../components/RiskBadge';

export default function DashboardPage() {
  const { lang, t } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/dashboard/analytics');
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const summary = data?.summary || {};
  const weather = data?.currentWeatherSnapshot;

  return (
    <DashboardLayout
      title={t('dashOverview')}
      subtitle={
        lang === 'hi'
          ? 'मध्य प्रदेश कटाई-उपरांत मौसम जोखिम और ग्राम निगरानी सारांश'
          : 'Centralized post-harvest drying suitability & village weather risk overview'
      }
    >
      {error && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-800/60 bg-forest-900/70 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <DataSourceBadge source={weather?.source} isLive={weather?.source === 'open-meteo-live'} />
          <span className="rounded-full border border-emerald-800 bg-forest-950/70 px-3 py-0.5 text-[11px] text-sage-200">
            DB: {data?.dbStatus?.mode === 'mongodb' ? 'MongoDB Connected' : 'Seeded Demo Store'}
          </span>
        </div>
        <button
          onClick={loadAnalytics}
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700 bg-forest-800 px-3.5 py-1.5 text-xs font-medium text-sage-200 hover:text-white transition"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{lang === 'hi' ? 'रिफ्रेश करें' : 'Refresh'}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-emerald-800/60 bg-forest-900/80 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-sage-300">{t('villagesMonitored')}</span>
            <MapPin className="h-4 w-4 text-gold-400" />
          </div>
          <div className="mt-2 font-serif text-3xl font-bold text-white">
            {summary.totalVillages ?? '—'}
          </div>
          <div className="mt-1 text-[11px] text-sage-400">
            Across {summary.totalDistricts ?? 4} MP Districts
          </div>
        </div>

        <div className="rounded-2xl border border-rose-500/35 bg-rose-950/20 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-rose-200">{t('highRiskLocs')}</span>
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 font-serif text-3xl font-bold text-rose-300">
            {summary.highRiskCount ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-rose-200/70">
            Immediate tarpaulin/shed cover advised
          </div>
        </div>

        <div className="rounded-2xl border border-amber-500/35 bg-amber-950/20 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-amber-200">{t('mediumRiskLocs')}</span>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 font-serif text-3xl font-bold text-amber-300">
            {summary.mediumRiskCount ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-amber-200/70">
            Watchful thin-layer sun drying
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/20 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-200">{t('lowRiskLocs')}</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-serif text-3xl font-bold text-emerald-300">
            {summary.lowRiskCount ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-emerald-200/70">
            Favourable open-air drying window
          </div>
        </div>
      </div>

      {/* Weather Snapshot Strip */}
      {weather && (
        <div className="rounded-2xl border border-emerald-800/60 bg-gradient-to-r from-forest-900 to-forest-800/80 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-400">
              <CloudSun className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs text-sage-300">
                Latest Monitored Weather · {weather.locationName}
              </div>
              <div className="text-sm font-semibold text-white mt-0.5">
                {weather.conditionSummary} · {weather.temperature}°C · Humidity {weather.humidity}% · Rain Prob{' '}
                {weather.rainProbability}% · Wind {weather.windSpeed} km/h
              </div>
            </div>
          </div>
          <Link
            to="/risk-prediction"
            className="inline-flex items-center gap-1.5 rounded-full bg-gold-400 px-4 py-2 text-xs font-bold text-forest-950 hover:bg-gold-300 transition"
          >
            <span>{t('analyzeNow')}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Crop-Wise Risk Distribution */}
        <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-6">
          <h2 className="font-serif text-lg font-bold text-white">
            {lang === 'hi' ? 'फसल-वार जोखिम वितरण' : 'Crop-Wise Drying Risk Distribution'}
          </h2>
          <p className="text-xs text-sage-300 mb-4">
            Distribution of LOW, MEDIUM, and HIGH risk assessments across monitored crops
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.cropDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#16382b" />
                <XAxis dataKey="crop" stroke="#9cb8aa" fontSize={12} />
                <YAxis stroke="#9cb8aa" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1c15',
                    borderColor: '#1f4d3b',
                    borderRadius: 12,
                    color: '#fff',
                  }}
                />
                <Legend />
                <Bar dataKey="LOW" stackId="a" fill="#22c55e" radius={[0, 0, 0, 0]} />
                <Bar dataKey="MEDIUM" stackId="a" fill="#f59e0b" />
                <Bar dataKey="HIGH" stackId="a" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 7-Day Weather Trend */}
        <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-6">
          <h2 className="font-serif text-lg font-bold text-white">
            {lang === 'hi' ? '7-दिवसीय आर्द्रता व वर्षा प्रवृत्ति' : '7-Day Humidity & Rain Trend'}
          </h2>
          <p className="text-xs text-sage-300 mb-4">
            Upcoming relative humidity (%) vs precipitation probability (%)
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.weatherTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#16382b" />
                <XAxis dataKey="date" stroke="#9cb8aa" fontSize={11} />
                <YAxis stroke="#9cb8aa" fontSize={12} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1c15',
                    borderColor: '#1f4d3b',
                    borderRadius: 12,
                    color: '#fff',
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="humidity"
                  name="Humidity %"
                  stroke="#e5c158"
                  fill="#e5c158"
                  fillOpacity={0.2}
                />
                <Area
                  type="monotone"
                  dataKey="rainProbability"
                  name="Rain Prob %"
                  stroke="#38bdf8"
                  fill="#38bdf8"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Alerts & Advisories */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Alerts */}
        <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BellRing className="h-4 w-4 text-gold-400" />
              <h2 className="font-serif text-lg font-bold text-white">{t('recentAlerts')}</h2>
            </div>
            <Link to="/reports" className="text-xs text-gold-400 hover:underline">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {(data?.recentAlerts || []).map((al) => (
              <div
                key={al._id}
                className="rounded-2xl border border-emerald-800/50 bg-forest-950/60 p-4 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">
                    {lang === 'hi' ? al.titleHi : al.titleEn}
                  </span>
                  <RiskBadge level={al.severity} size="sm" />
                </div>
                <p className="text-xs text-sage-300 leading-relaxed">
                  {lang === 'hi' ? al.messageHi : al.messageEn}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Advisories */}
        <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-gold-400" />
              <h2 className="font-serif text-lg font-bold text-white">{t('recentAdvisories')}</h2>
            </div>
            <Link to="/advisories" className="text-xs text-gold-400 hover:underline">
              Open Advisory Studio
            </Link>
          </div>

          <div className="space-y-3">
            {(data?.recentAdvisories || []).map((adv) => (
              <div
                key={adv._id}
                className="rounded-2xl border border-emerald-800/50 bg-forest-950/60 p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-bold text-white">
                    {adv.villageName}, {adv.district} — {lang === 'hi' ? adv.cropNameHi : adv.cropName}
                  </div>
                  <div className="text-[11px] text-sage-300 mt-0.5">
                    {adv.advisoryCode} · {adv.officerName}
                  </div>
                </div>
                <RiskBadge level={adv.riskLevel} score={adv.riskScore} size="sm" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
