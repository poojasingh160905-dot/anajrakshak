import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  CloudRain,
  Cpu,
  FileSpreadsheet,
  MapPin,
  ArrowRight,
  Plus,
  CheckCircle2,
  Languages,
  Sprout,
  Sun,
  AlertTriangle,
  ShieldAlert,
  Printer,
  Users,
  X,
} from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { RiskBadge, DataSourceBadge } from '../components/RiskBadge';

export default function LandingPage() {
  const { lang, toggleLang, t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [demoData, setDemoData] = useState(null);
  const [selectedScenario, setSelectedScenario] = useState(null);

  useEffect(() => {
    api
      .get('/demo/overview')
      .then((res) => setDemoData(res.data))
      .catch(() => {});
  }, []);

  const scenarios = demoData?.scenarios || [
    {
      key: 'favourable',
      titleEn: 'Favourable Sun Drying',
      titleHi: 'अनुकूल धूप में सुखाना',
      crop: 'Wheat (Bhopal)',
      riskLevel: 'LOW',
      riskScore: 14.5,
      weather: { temperature: 33.4, humidity: 38, rainProbability: 6, windSpeed: 12.5 },
      summaryEn: 'Clear sky, low humidity (38%), and steady breeze support safe open-air drying.',
      summaryHi: 'साफ आसमान, कम नमी (38%) और हल्की हवा खुले में सुखाने के लिए अनुकूल है।',
    },
    {
      key: 'moderate',
      titleEn: 'Moderate & Uncertain Humidity',
      titleHi: 'मध्यम और अनिश्चित आर्द्रता',
      crop: 'Soybean (Raisen)',
      riskLevel: 'MEDIUM',
      riskScore: 48.0,
      weather: { temperature: 27.6, humidity: 65, rainProbability: 38, windSpeed: 7.1 },
      summaryEn: '65% humidity and partly cloudy skies slow evaporation; keep tarpaulins handy.',
      summaryHi: '65% नमी और आंशिक बादलों के कारण सुखाने में अधिक समय लगेगा; तिरपाल पास रखें।',
    },
    {
      key: 'high_risk',
      titleEn: 'High Rainfall & Humidity Threat',
      titleHi: 'उच्च वर्षा व आर्द्रता जोखिम',
      crop: 'Wheat (Sehore)',
      riskLevel: 'HIGH',
      riskScore: 84.5,
      weather: { temperature: 23.8, humidity: 82, rainProbability: 75, windSpeed: 5.2 },
      summaryEn: '82% humidity and 75% rain probability make open-air drying unsafe; shift under cover.',
      summaryHi: '82% नमी और 75% बारिश की संभावना से खुले में सुखाना असुरक्षित है; शेड में ढकें।',
    },
  ];

  const scenarioImages = [
    '/images/hero-harvest.jpg',
    '/images/farmers-drying.jpg',
    '/images/crop-protection.jpg',
  ];

  const modules = [
    {
      icon: Cpu,
      title: lang === 'hi' ? 'AI फसल सुखाने जोखिम इंजन' : 'AI Drying Risk Engine',
      desc:
        lang === 'hi'
          ? 'तापमान, आर्द्रता, वर्षा संभावना और फसल मानकों का विश्लेषण कर स्पष्ट जोखिम स्कोर देता है।'
          : 'Analyses crop thresholds, humidity, temperature, wind, and rain probability with transparent factor scoring.',
      to: '/risk-prediction',
    },
    {
      icon: CloudRain,
      title: lang === 'hi' ? 'मौसम पूर्वानुमान विश्लेषण' : 'Weather Forecast Analysis',
      desc:
        lang === 'hi'
          ? 'प्रत्येक ग्राम के लिए 7-दिवसीय मौसम रुझान और स्पष्ट डेमो बैकअप।'
          : 'Live Open-Meteo 7-day village weather trends paired with a clearly labelled demonstration fallback.',
      to: '/weather',
    },
    {
      icon: Printer,
      title: lang === 'hi' ? 'ग्राम-वार प्रिंट व PDF सलाह' : 'Village-Wise Printable PDF',
      desc:
        lang === 'hi'
          ? 'अधिकारियों द्वारा हिंदी व अंग्रेजी में प्रिंट योग्य ग्राम सूचना पत्र तैयार करने की सुविधा।'
          : 'Generates bilingual English & Hindi village advisories ready to print for farmers without smartphones.',
      to: '/advisories',
    },
    {
      icon: MapPin,
      title: lang === 'hi' ? 'जोखिम मानचित्र व फील्ड जांच' : 'Risk Map & Field Verification',
      desc:
        lang === 'hi'
          ? 'मध्य प्रदेश के गांवों का हरा/पीला/लाल जोखिम मानचित्र और जमीनी निरीक्षण रिकॉर्ड।'
          : 'Interactive Madhya Pradesh district & village risk map combined with officer field inspection logs.',
      to: '/map',
    },
  ];

  const techStrip = [
    'Open-Meteo Weather API',
    'Scikit-learn ML Pipeline',
    'Node.js + Express REST',
    'MongoDB + Mongoose',
    'Bilingual EN / हिंदी',
    'Printable Village PDF',
  ];

  return (
    <div className="min-h-screen bg-forest-950 text-[#f4f7f4]">
      {/* ================= HERO + FLOATING NAVBAR ================= */}
      <header className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-45 scale-105"
          style={{ backgroundImage: "url('/images/hero-harvest.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-950/90 via-forest-950/65 to-forest-950" />

        {/* Top Floating Pill Navigation */}
        <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 pt-5">
          <nav className="flex flex-wrap items-center justify-between gap-4">
            {/* Brand */}
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400 text-forest-950 shadow-lg shadow-gold-400/20">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <span className="font-serif text-xl font-bold tracking-tight text-white">
                  AnajRakshak
                </span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-gold-400">
                  Post-Harvest Intelligence
                </span>
              </div>
            </Link>

            {/* Center Translucent Pill */}
            <div className="hidden lg:flex items-center gap-6 rounded-full border border-white/15 bg-forest-900/75 backdrop-blur-md px-7 py-2.5 text-xs font-medium text-sage-200">
              <a href="#top" className="text-white hover:text-gold-400 transition">
                {t('navHome')}
              </a>
              <a href="#problem" className="hover:text-gold-400 transition">
                {t('navProblem')}
              </a>
              <a href="#scenarios" className="hover:text-gold-400 transition">
                {t('navScenarios')}
              </a>
              <a href="#modules" className="hover:text-gold-400 transition">
                {t('navModules')}
              </a>
              <a href="#how" className="hover:text-gold-400 transition">
                {t('navHow')}
              </a>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={toggleLang}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-forest-900/80 backdrop-blur-md px-3.5 py-2 text-xs font-semibold text-gold-300 hover:bg-forest-800 transition"
              >
                <Languages className="h-3.5 w-3.5" />
                <span>{lang === 'en' ? 'हिंदी' : 'English'}</span>
              </button>
              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-xs font-bold text-forest-950 shadow-lg shadow-gold-400/20 hover:bg-gold-300 transition"
              >
                <span>{isAuthenticated ? t('openDashboard') : t('officerLogin')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </nav>
        </div>

        {/* Hero Headline */}
        <div id="top" className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 pt-14 pb-16 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-forest-900/80 px-4 py-1.5 text-[11px] font-medium text-gold-300 mb-6">
            <Sprout className="h-3.5 w-3.5" />
            <span>
              {lang === 'hi'
                ? 'मध्य प्रदेश कृषि प्रदर्शन क्षेत्र · भोपाल, सीहोर, विदिशा, रायसेन'
                : 'Central Post-Harvest Weather Intelligence · Madhya Pradesh Demo Region'}
            </span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.12] text-white tracking-tight">
            {t('tagline')}
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm sm:text-base leading-relaxed text-sage-200">
            {t('heroSub')}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-7 py-3.5 text-sm font-bold text-forest-950 shadow-xl shadow-gold-400/20 hover:bg-gold-300 transition"
            >
              <span>{t('heroCtaPrimary')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#scenarios"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-forest-900/75 backdrop-blur-md px-6 py-3.5 text-sm font-semibold text-white hover:border-gold-400/60 transition"
            >
              <span>{t('heroCtaSecondary')}</span>
            </a>
          </div>

          {/* Featured Overlapping Emerald Card (Reference Layout Signature Block) */}
          <div className="mt-14 mx-auto max-w-5xl rounded-3xl border border-emerald-700/40 bg-gradient-to-br from-forest-800/95 via-forest-900/95 to-forest-950/95 p-6 sm:p-8 shadow-2xl text-left">
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <RiskBadge level="HIGH" score={84.5} />
                  <DataSourceBadge isLive={false} />
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                  {lang === 'hi'
                    ? 'सीहोर (बिल्किसगंज) — गेहूँ कटाई-उपरांत चेतावनी'
                    : 'Sehore (Bilquisganj) — Wheat Drying Risk Assessment'}
                </h3>

                <p className="text-sm leading-relaxed text-sage-200">
                  {lang === 'hi'
                    ? '“आगामी मौसम खुले में गेहूँ सुखाने के लिए उपयुक्त नहीं है। फसल को बारिश से बचाने के लिए तिरपाल से ढकें और हवादार छत के नीचे रखें।”'
                    : '“Upcoming weather conditions (82% humidity, 75% rain probability) may not be suitable for open-air drying. Protect harvested wheat from rain and use a covered, well-ventilated drying arrangement.”'}
                </p>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-950/70 border border-emerald-800/60 px-3.5 py-1.5 text-xs text-sage-200">
                    <CheckCircle2 className="h-3.5 w-3.5 text-gold-400" />
                    {lang === 'hi' ? 'किसान के पास स्मार्टफोन जरूरी नहीं' : 'No Farmer Smartphone Required'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-950/70 border border-emerald-800/60 px-3.5 py-1.5 text-xs text-sage-200">
                    <CheckCircle2 className="h-3.5 w-3.5 text-gold-400" />
                    {lang === 'hi' ? 'प्रिंट योग्य ग्राम सूचना' : 'Printable Panchayat Advisories'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-950/70 border border-emerald-800/60 px-3.5 py-1.5 text-xs text-sage-200">
                    <CheckCircle2 className="h-3.5 w-3.5 text-gold-400" />
                    {lang === 'hi' ? 'अंग्रेजी व हिंदी समर्थन' : 'Bilingual EN & हिंदी'}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 relative">
                <div className="relative overflow-hidden rounded-2xl border border-emerald-700/40 aspect-[4/3]">
                  <img
                    src="/images/crop-protection.jpg"
                    alt="Protected harvested grain under ventilated farm shelter"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                    <span className="rounded-full bg-forest-950/85 px-3 py-1 text-gold-300 font-medium">
                      Humidity 82% · Rain 75%
                    </span>
                    <button
                      onClick={() => navigate('/login')}
                      className="rounded-full bg-gold-400 px-3 py-1 font-bold text-forest-950 hover:bg-gold-300 transition"
                    >
                      {lang === 'hi' ? 'विवरण देखें' : 'Inspect Demo'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ================= PROBLEM & SOLUTION SPLIT SECTION ================= */}
      <section id="problem" className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="grid gap-12 lg:grid-cols-12 items-center">
          {/* Left Visual Card with Floating Badges */}
          <div className="lg:col-span-6 relative">
            <div className="relative overflow-hidden rounded-3xl border border-emerald-800/50 bg-forest-900 shadow-2xl">
              <img
                src="/images/farmers-drying.jpg"
                alt="Indian extension officers inspecting grain drying in Madhya Pradesh"
                className="w-full h-[360px] sm:h-[420px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/75 via-transparent to-forest-950/30" />

              {/* Top-left floating location pill */}
              <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-1.5 text-xs font-semibold text-forest-950 shadow-lg">
                <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                <span>Bhopal · Sehore · Vidisha · Raisen</span>
              </div>

              {/* Bottom floating emerald stat badge */}
              <div className="absolute bottom-4 left-6 rounded-2xl border border-emerald-500/40 bg-forest-800/95 backdrop-blur-md px-5 py-4 shadow-xl">
                <div className="font-serif text-3xl font-bold text-gold-400">5+</div>
                <div className="text-xs font-medium text-sage-200 mt-0.5">
                  {lang === 'hi'
                    ? 'प्रमुख फसलें: गेहूँ, धान, सोयाबीन, मक्का, चना'
                    : 'Staple Crops Monitored'}
                </div>
              </div>
            </div>
          </div>

          {/* Right Editorial Copy */}
          <div className="lg:col-span-6 space-y-5">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              {t('problemEyebrow')}
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
              {t('problemHeading')}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-sage-200">
              {t('problemBody1')}
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-sage-300">
              {t('problemBody2')}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-xs font-bold text-forest-950 hover:bg-gold-300 transition"
              >
                <span>{t('openDashboard')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href="#how"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-700/70 px-6 py-3 text-xs font-semibold text-sage-200 hover:text-white transition"
              >
                <span>{t('howHeading')}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 3-CARD DEMO SCENARIOS SHOWCASE ================= */}
      <section id="scenarios" className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            {t('scenariosHeading')}
          </h2>
          <p className="mt-3 text-sm text-sage-300">{t('scenariosSub')}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 items-stretch">
          {scenarios.map((sc, idx) => {
            const isMiddle = idx === 1;
            return (
              <div
                key={sc.key}
                className={`group relative overflow-hidden rounded-3xl border transition-all duration-300 ${
                  isMiddle
                    ? 'border-gold-400/50 bg-forest-800 shadow-2xl md:-translate-y-2'
                    : 'border-emerald-800/50 bg-forest-900 hover:border-gold-400/40'
                }`}
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={scenarioImages[idx % scenarioImages.length]}
                    alt={sc.titleEn}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/35 to-transparent" />

                  <div className="absolute top-3.5 left-3.5">
                    <RiskBadge level={sc.riskLevel} score={sc.riskScore} size="sm" />
                  </div>

                  <button
                    onClick={() => setSelectedScenario(sc)}
                    title="Inspect Scenario"
                    className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-forest-950 shadow-lg hover:bg-gold-400 transition"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="p-6 space-y-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-gold-400">
                    {sc.crop}
                  </div>
                  <h3 className="font-serif text-xl font-bold text-white">
                    {lang === 'hi' ? sc.titleHi : sc.titleEn}
                  </h3>
                  <p className="text-xs leading-relaxed text-sage-200">
                    {lang === 'hi' ? sc.summaryHi : sc.summaryEn}
                  </p>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-emerald-800/60 text-center text-[11px]">
                    <div className="rounded-xl bg-forest-950/60 p-2">
                      <div className="text-sage-400">Temp</div>
                      <div className="font-semibold text-white">{sc.weather?.temperature}°C</div>
                    </div>
                    <div className="rounded-xl bg-forest-950/60 p-2">
                      <div className="text-sage-400">Humidity</div>
                      <div className="font-semibold text-white">{sc.weather?.humidity}%</div>
                    </div>
                    <div className="rounded-xl bg-forest-950/60 p-2">
                      <div className="text-sage-400">Rain Prob</div>
                      <div className="font-semibold text-white">{sc.weather?.rainProbability}%</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= GOLD TECHNOLOGY & IMPACT STRIP ================= */}
      <div className="bg-gold-400 text-forest-950 py-4 my-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-wrap items-center justify-around gap-4 text-xs sm:text-sm font-bold tracking-wide">
          {techStrip.map((item) => (
            <div key={item} className="flex items-center gap-2">
              <Sprout className="h-4 w-4" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ================= 4-CARD INTELLIGENCE MODULES GRID ================= */}
      <section id="modules" className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            {t('modulesHeading')}
          </h2>
          <p className="mt-3 text-sm text-sage-300">{t('modulesSub')}</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="flex flex-col justify-between rounded-3xl border border-emerald-800/60 bg-forest-800/75 p-6 hover:border-gold-400/50 hover:-translate-y-1 transition-all"
              >
                <div>
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-400/30 bg-forest-900 text-gold-400">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-white">{mod.title}</h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-sage-200">{mod.desc}</p>
                </div>

                <Link
                  to={isAuthenticated ? mod.to : '/login'}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-400 hover:text-gold-300"
                >
                  <span>{lang === 'hi' ? 'खोलें' : 'Open Module'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= HOW IT WORKS FOR SMALL FARMERS ================= */}
      <section id="how" className="mx-auto max-w-7xl px-4 sm:px-6 pb-20">
        <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-8 sm:p-10">
          <div className="max-w-2xl mb-8">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              {lang === 'hi' ? 'सामाजिक प्रभाव कार्यप्रणाली' : 'INCLUSIVE RURAL WORKFLOW'}
            </div>
            <h2 className="font-serif text-3xl font-bold text-white mt-2">{t('howHeading')}</h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: lang === 'hi' ? 'मौसम डेटा संग्रह' : 'Weather & Forecast Sync',
                body:
                  lang === 'hi'
                    ? 'चयनित जिलों और गांवों का तापमान, नमी व वर्षा पूर्वानुमान एकत्र किया जाता है।'
                    : 'Fetches village-level temperature, humidity, wind, and rain forecast from Open-Meteo or demo scenarios.',
              },
              {
                step: '02',
                title: lang === 'hi' ? 'AI/ML जोखिम मूल्यांकन' : 'Crop-Specific Risk AI',
                body:
                  lang === 'hi'
                    ? 'फसल मानक और मशीन लर्निंग पाइपलाइन से कम/मध्यम/उच्च जोखिम निकलता है।'
                    : 'Transparent rule-baseline & Scikit-learn model score drying suitability without claiming moisture lab tests.',
              },
              {
                step: '03',
                title: lang === 'hi' ? 'द्विभाषी सलाह निर्माण' : 'Bilingual Advisory PDF',
                body:
                  lang === 'hi'
                    ? 'तिरपाल, शेड और कम लागत वाले व्यावहारिक उपाय हिंदी व अंग्रेजी में बनते हैं।'
                    : 'Generates practical low-cost precautions in Hindi and English ready to print on A4 sheets.',
              },
              {
                step: '04',
                title: lang === 'hi' ? 'पंचायत व किसान संचार' : 'Panchayat & Officer Reach',
                body:
                  lang === 'hi'
                    ? 'कृषि अधिकारी बिना स्मार्टफोन वाले किसानों तक नोटिस बोर्ड या घोषणा से संदेश पहुँचाते हैं।'
                    : 'Officers print, display at Panchayat Kendras, or announce advisories to farmers without smartphones.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-emerald-800/50 bg-forest-950/60 p-5">
                <div className="font-serif text-2xl font-bold text-gold-400">{item.step}</div>
                <h4 className="mt-2 font-semibold text-white text-sm">{item.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-sage-300">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= METRICS & FOOTER ================= */}
      <footer className="border-t border-emerald-900/70 bg-forest-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                {t('footerTitle')}
              </h2>
              <p className="mt-2 text-xs text-sage-300">{t('disclaimerShort')}</p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-6 text-left sm:text-center">
              <div>
                <div className="font-serif text-3xl font-bold text-gold-400">
                  {demoData?.stats?.monitoredDistricts ?? 4}+
                </div>
                <div className="text-xs text-sage-300 mt-1">MP Districts</div>
              </div>
              <div>
                <div className="font-serif text-3xl font-bold text-gold-400">
                  {demoData?.stats?.monitoredVillages ?? 8}+
                </div>
                <div className="text-xs text-sage-300 mt-1">Demo Villages</div>
              </div>
              <div>
                <div className="font-serif text-3xl font-bold text-gold-400">
                  {demoData?.stats?.supportedCrops ?? 5}
                </div>
                <div className="text-xs text-sage-300 mt-1">Staple Crops</div>
              </div>
              <div>
                <div className="font-serif text-3xl font-bold text-gold-400">2</div>
                <div className="text-xs text-sage-300 mt-1">EN & हिंदी</div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Scenario Quick-Inspect Modal */}
      {selectedScenario && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-3xl border border-emerald-700/60 bg-forest-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <RiskBadge level={selectedScenario.riskLevel} score={selectedScenario.riskScore} />
                <h3 className="font-serif text-2xl font-bold text-white mt-2">
                  {lang === 'hi' ? selectedScenario.titleHi : selectedScenario.titleEn}
                </h3>
                <p className="text-xs text-gold-400 mt-0.5">{selectedScenario.crop}</p>
              </div>
              <button
                onClick={() => setSelectedScenario(null)}
                className="rounded-full p-1.5 text-sage-300 hover:bg-forest-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-sage-200 leading-relaxed">
              {lang === 'hi' ? selectedScenario.summaryHi : selectedScenario.summaryEn}
            </p>
            <div className="rounded-2xl bg-forest-950/70 p-4 text-xs text-sage-300 space-y-1">
              <div>
                <strong className="text-white">Temperature:</strong> {selectedScenario.weather?.temperature} °C
              </div>
              <div>
                <strong className="text-white">Relative Humidity:</strong> {selectedScenario.weather?.humidity}%
              </div>
              <div>
                <strong className="text-white">Rain Probability:</strong> {selectedScenario.weather?.rainProbability}%
              </div>
              <div>
                <strong className="text-white">Wind Speed:</strong> {selectedScenario.weather?.windSpeed} km/h
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedScenario(null)}
                className="rounded-full border border-emerald-700 px-4 py-2 text-xs text-sage-200"
              >
                Close
              </button>
              <Link
                to="/login"
                className="rounded-full bg-gold-400 px-5 py-2 text-xs font-bold text-forest-950 hover:bg-gold-300"
              >
                Test in AI Risk Engine
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
