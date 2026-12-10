import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Cpu,
  CloudSun,
  FileText,
  MapPin,
  Map as MapIcon,
  Wheat,
  ClipboardCheck,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Languages,
  ShieldCheck,
  Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function DashboardLayout({ children, title, subtitle }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const navigate = useNavigate();

  const navItems = [
    { to: '/dashboard', label: t('dashOverview'), icon: LayoutDashboard },
    { to: '/risk-prediction', label: t('dashRisk'), icon: Cpu },
    { to: '/weather', label: t('dashWeather'), icon: CloudSun },
    { to: '/advisories', label: t('dashAdvisories'), icon: FileText },
    { to: '/map', label: t('dashMap'), icon: MapIcon },
    { to: '/locations', label: t('dashLocations'), icon: MapPin },
    { to: '/crops', label: t('dashCrops'), icon: Wheat },
    { to: '/field-verification', label: t('dashField'), icon: ClipboardCheck },
    { to: '/reports', label: t('dashReports'), icon: BarChart3 },
  ];

  if (isAdmin) {
    navItems.push({ to: '/settings', label: t('dashSettings'), icon: Settings });
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-forest-950 text-[#f4f7f4] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 w-68 flex-shrink-0 border-r border-emerald-900/60 bg-forest-900/95 backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col justify-between p-4">
          <div>
            {/* Brand */}
            <div className="flex items-center justify-between px-2 py-3 mb-5 border-b border-emerald-900/60">
              <Link to="/" className="flex items-center gap-2.5 group">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-400 text-forest-950 shadow-lg shadow-gold-400/20">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-serif text-lg font-bold tracking-tight text-white leading-none">
                    AnajRakshak
                  </div>
                  <div className="text-[10px] uppercase tracking-widest text-gold-400 mt-1">
                    Post-Harvest AI
                  </div>
                </div>
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden rounded-lg p-1.5 text-sage-300 hover:bg-forest-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Navigation */}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-gold-400 text-forest-950 shadow-md shadow-gold-400/15 font-semibold'
                          : 'text-sage-200 hover:bg-forest-800/80 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Bottom User & Home */}
          <div className="space-y-3 pt-4 border-t border-emerald-900/60">
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-xl border border-emerald-800/60 bg-forest-800/40 px-3.5 py-2 text-xs text-sage-200 hover:bg-forest-800 hover:text-white transition"
            >
              <Home className="h-3.5 w-3.5 text-gold-400" />
              <span>{lang === 'hi' ? 'मुख्य वेबसाइट देखें' : 'Public Landing Page'}</span>
            </Link>

            <div className="rounded-2xl bg-forest-800/70 border border-emerald-800/50 p-3">
              <div className="text-xs font-semibold text-white truncate">{user?.name}</div>
              <div className="text-[11px] text-gold-400 mt-0.5">{user?.role}</div>
              <div className="text-[11px] text-sage-300 truncate">{user?.district} Cell</div>
              <button
                onClick={handleLogout}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t('logout')}</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-30 border-b border-emerald-900/60 bg-forest-950/85 backdrop-blur-xl px-4 sm:px-6 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden rounded-xl border border-emerald-800/60 bg-forest-900 p-2 text-sage-200 hover:text-white"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-serif text-xl sm:text-2xl font-semibold text-white tracking-tight">
                  {title}
                </h1>
                {subtitle && <p className="text-xs text-sage-300 mt-0.5">{subtitle}</p>}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={toggleLang}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/70 bg-forest-800/80 px-3.5 py-1.5 text-xs font-semibold text-gold-300 hover:bg-forest-700 transition"
                title="Switch English / Hindi"
              >
                <Languages className="h-3.5 w-3.5" />
                <span>{lang === 'en' ? 'हिंदी में देखें' : 'Switch to English'}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">{children}</main>

        {/* Scientific Integrity Footer */}
        <footer className="no-print border-t border-emerald-900/50 bg-forest-900/40 px-6 py-3 text-[11px] text-sage-300 flex flex-wrap items-center justify-between gap-2">
          <span>{t('disclaimerShort')}</span>
          <span className="text-sage-400">AnajRakshak · Central Post-Harvest Intelligence Portal</span>
        </footer>
      </div>
    </div>
  );
}
