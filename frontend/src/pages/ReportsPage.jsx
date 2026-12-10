import React, { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { RiskBadge } from '../components/RiskBadge';
import { downloadSummaryTablePDF } from '../utils/pdfExport';

export default function ReportsPage() {
  const { lang } = useLanguage();
  const [analytics, setAnalytics] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [tab, setTab] = useState('daily');

  useEffect(() => {
    Promise.all([api.get('/dashboard/analytics'), api.get('/predictions')]).then(
      ([aRes, pRes]) => {
        setAnalytics(aRes.data);
        setPredictions(pRes.data.predictions || []);
      }
    );
  }, []);

  const exportCSV = async (type) => {
    const res = await api.get(`/reports/export.csv?type=${type}`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `anajrakshak-${type}-report.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    downloadSummaryTablePDF({
      title: 'Post-Harvest Risk & Village Comparison Report',
      subtitle: 'Madhya Pradesh Demonstration Region',
      columns: ['Village', 'District', 'Crop', 'Risk Level', 'Score', 'Temp C', 'Humidity %', 'Rain %'],
      rows: (analytics?.villageComparison || []).map((v) => [
        v.village,
        v.district,
        v.cropName,
        v.riskLevel,
        v.riskScore,
        v.temperature,
        v.humidity,
        v.rainProbability,
      ]),
      filename: 'anajrakshak-summary-report.pdf',
    });
  };

  return (
    <DashboardLayout
      title={lang === 'hi' ? 'रिपोर्ट व कृषि विश्लेषण' : 'Reports & Analytics'}
      subtitle="Daily risk logs, weekly weather trends, village-wise comparisons, alerts, and CSV/PDF exports"
    >
      {/* Export Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-800/60 bg-forest-900/80 p-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'daily', label: 'Daily Risk Reports' },
            { id: 'comparison', label: 'Village & Crop Analysis' },
            { id: 'alerts', label: 'Alert History' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition ${
                tab === t.id
                  ? 'bg-gold-400 text-forest-950 border-gold-400'
                  : 'bg-forest-950 text-sage-200 border-emerald-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportCSV('risk')}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700 bg-forest-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-700"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-gold-400" />
            <span>Risk CSV</span>
          </button>
          <button
            onClick={() => exportCSV('field')}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700 bg-forest-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-700"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-gold-400" />
            <span>Field CSV</span>
          </button>
          <button
            onClick={exportPDF}
            className="inline-flex items-center gap-1.5 rounded-full bg-gold-400 px-4 py-2 text-xs font-bold text-forest-950 hover:bg-gold-300"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Summary PDF</span>
          </button>
        </div>
      </div>

      {tab === 'daily' && (
        <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-6 overflow-x-auto">
          <h3 className="font-serif text-lg font-bold text-white mb-4">Daily Risk Assessments</h3>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-emerald-800 text-sage-300">
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Location</th>
                <th className="py-2.5 pr-4">Crop</th>
                <th className="py-2.5 pr-4">Risk Tier</th>
                <th className="py-2.5 pr-4">Engine</th>
                <th className="py-2.5">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-900/60">
              {predictions.map((p) => (
                <tr key={p._id} className="hover:bg-forest-800/40">
                  <td className="py-2.5 pr-4 text-sage-300">{String(p.createdAt).split('T')[0]}</td>
                  <td className="py-2.5 pr-4 font-semibold text-white">{p.locationName}</td>
                  <td className="py-2.5 pr-4 text-sage-200">{p.cropName}</td>
                  <td className="py-2.5 pr-4">
                    <RiskBadge level={p.riskLevel} score={p.riskScore} size="sm" />
                  </td>
                  <td className="py-2.5 pr-4 text-sage-300">{p.engineUsed}</td>
                  <td className="py-2.5 text-gold-300">{p.isDemo ? 'Demonstration' : 'Live API'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'comparison' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-6">
            <h3 className="font-serif text-lg font-bold text-white mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-gold-400" />
              <span>Village-Wise Drying Risk Score Comparison</span>
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.villageComparison || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#16382b" />
                  <XAxis dataKey="village" stroke="#9cb8aa" fontSize={11} />
                  <YAxis stroke="#9cb8aa" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1c15',
                      borderColor: '#1f4d3b',
                      borderRadius: 12,
                    }}
                  />
                  <Bar dataKey="riskScore" name="Risk Score" fill="#e5c158" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-6">
            <h3 className="font-serif text-lg font-bold text-white mb-4">
              Crop-Wise Average Risk Score
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.cropDistribution || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#16382b" />
                  <XAxis dataKey="crop" stroke="#9cb8aa" fontSize={12} />
                  <YAxis stroke="#9cb8aa" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1c15',
                      borderColor: '#1f4d3b',
                      borderRadius: 12,
                    }}
                  />
                  <Bar dataKey="avgScore" name="Avg Risk Score" fill="#22c55e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'alerts' && (
        <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-6 space-y-3">
          <h3 className="font-serif text-lg font-bold text-white">Historical Alert Records</h3>
          {(analytics?.recentAlerts || []).map((al) => (
            <div
              key={al._id}
              className="rounded-2xl border border-emerald-800/60 bg-forest-950/60 p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs font-bold text-white">
                  {lang === 'hi' ? al.titleHi : al.titleEn}
                </div>
                <div className="text-xs text-sage-300 mt-0.5">
                  {lang === 'hi' ? al.messageHi : al.messageEn}
                </div>
              </div>
              <RiskBadge level={al.severity} size="sm" />
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
