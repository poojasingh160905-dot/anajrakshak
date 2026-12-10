import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, User, ArrowRight, Languages, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const DEMO_ACCOUNTS = [
  {
    role: 'Administrator',
    email: 'admin@anajrakshak.in',
    pass: 'Admin@123',
    desc: 'Manage users, locations, crop thresholds & system settings.',
  },
  {
    role: 'Agricultural Officer',
    email: 'officer@anajrakshak.in',
    pass: 'Officer@123',
    desc: 'Generate village advisories, verify field logs & download PDFs.',
  },
  {
    role: 'Viewer',
    email: 'viewer@anajrakshak.in',
    pass: 'Viewer@123',
    desc: 'Inspect dashboards, weather forecasts, risk map & reports.',
  },
];

export default function LoginPage() {
  const { login, registerViewer } = useAuth();
  const { lang, toggleLang } = useLanguage();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('officer@anajrakshak.in');
  const [password, setPassword] = useState('Officer@123');
  const [district, setDistrict] = useState('Sehore');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await registerViewer({ name, email, password, district });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (acc) => {
    setError('');
    setEmail(acc.email);
    setPassword(acc.pass);
    setSubmitting(true);
    try {
      await login(acc.email, acc.pass);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-forest-950 text-[#f4f7f4] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400 text-forest-950">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="font-serif text-xl font-bold text-white">AnajRakshak</div>
              <div className="text-[10px] uppercase tracking-widest text-gold-400">
                Agricultural Department Portal
              </div>
            </div>
          </Link>

          <button
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-800 bg-forest-900 px-3.5 py-2 text-xs font-semibold text-gold-300"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{lang === 'en' ? 'हिंदी' : 'English'}</span>
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Left Login / Register Form */}
          <div className="lg:col-span-6 rounded-3xl border border-emerald-800/60 bg-forest-900/90 p-7 sm:p-8 shadow-2xl">
            <div className="flex gap-2 rounded-full bg-forest-950 p-1 mb-6">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 rounded-full py-2 text-xs font-semibold transition ${
                  mode === 'login' ? 'bg-gold-400 text-forest-950' : 'text-sage-300'
                }`}
              >
                {lang === 'hi' ? 'अधिकारी / उपयोगकर्ता लॉगिन' : 'Account Sign In'}
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 rounded-full py-2 text-xs font-semibold transition ${
                  mode === 'register' ? 'bg-gold-400 text-forest-950' : 'text-sage-300'
                }`}
              >
                {lang === 'hi' ? 'नया व्यूअर पंजीकरण' : 'Register Viewer'}
              </button>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              {mode === 'login'
                ? lang === 'hi'
                  ? 'केंद्रीकृत डैशबोर्ड में प्रवेश करें'
                  : 'Sign In to AnajRakshak'
                : lang === 'hi'
                ? 'नया व्यूअर खाता बनाएं'
                : 'Create Viewer Account'}
            </h1>
            <p className="mt-1.5 text-xs text-sage-300">
              JWT-authenticated portal with role-based access control.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-sage-200 mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 h-4 w-4 text-sage-400" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Suresh Verma"
                        className="w-full rounded-xl border border-emerald-800/70 bg-forest-950/70 pl-10 pr-4 py-2.5 text-sm text-white focus:border-gold-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-sage-200 mb-1.5">
                      District
                    </label>
                    <input
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full rounded-xl border border-emerald-800/70 bg-forest-950/70 px-4 py-2.5 text-sm text-white focus:border-gold-400 focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-sage-200 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-sage-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-emerald-800/70 bg-forest-950/70 pl-10 pr-4 py-2.5 text-sm text-white focus:border-gold-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-sage-200 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-sage-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-emerald-800/70 bg-forest-950/70 pl-10 pr-4 py-2.5 text-sm text-white focus:border-gold-400 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gold-400 py-3 text-sm font-bold text-forest-950 hover:bg-gold-300 disabled:opacity-60 transition"
              >
                <span>{submitting ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Register & Enter'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Right Demo Credentials Panel */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-3xl border border-gold-400/30 bg-forest-900/70 p-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-400">
                <Sparkles className="h-4 w-4" />
                <span>1-Click Presentation Demo Access</span>
              </div>
              <p className="mt-1.5 text-xs text-sage-300">
                Select any institutional role below to sign in instantly and test role-based permissions.
              </p>

              <div className="mt-4 space-y-3">
                {DEMO_ACCOUNTS.map((acc) => (
                  <div
                    key={acc.role}
                    className="rounded-2xl border border-emerald-800/60 bg-forest-950/60 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-bold text-white">{acc.role}</div>
                      <div className="text-[11px] text-sage-300 mt-0.5">{acc.desc}</div>
                      <div className="text-[11px] text-gold-300 mt-1 font-mono">
                        {acc.email} / {acc.pass}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => quickLogin(acc)}
                      className="rounded-full bg-emerald-500/20 border border-emerald-500/40 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-gold-400 hover:text-forest-950 hover:border-gold-400 transition"
                    >
                      Enter as {acc.role.split(' ')[0]}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
