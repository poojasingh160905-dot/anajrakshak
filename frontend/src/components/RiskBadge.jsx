import React from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle, Radio, FlaskConical } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function RiskBadge({ level, score, size = 'md' }) {
  const { t } = useLanguage();
  const normalized = String(level || 'LOW').toUpperCase();

  const styles = {
    LOW: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    MEDIUM: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    HIGH: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
  };

  const labels = {
    LOW: t('riskLow'),
    MEDIUM: t('riskMedium'),
    HIGH: t('riskHigh'),
  };

  const Icon =
    normalized === 'HIGH' ? ShieldAlert : normalized === 'MEDIUM' ? AlertTriangle : ShieldCheck;

  const pad = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-wide ${
        styles[normalized] || styles.LOW
      } ${pad}`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span>{labels[normalized] || normalized}</span>
      {score !== undefined && score !== null && (
        <span className="opacity-80">({score}/100)</span>
      )}
    </span>
  );
}

export function DataSourceBadge({ isLive, source }) {
  const { t } = useLanguage();
  const live = isLive || source === 'open-meteo-live' || source === 'openweather-live';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
        live
          ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
          : 'border-gold-400/35 bg-gold-400/10 text-gold-300'
      }`}
    >
      {live ? <Radio className="h-3 w-3 animate-pulse" /> : <FlaskConical className="h-3 w-3" />}
      <span>{live ? t('liveBadge') : t('demoBadge')}</span>
    </span>
  );
}
