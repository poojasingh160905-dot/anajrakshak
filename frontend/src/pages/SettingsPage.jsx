import React, { useEffect, useState } from 'react';
import { Users, Settings, Trash2, UserPlus } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

export default function SettingsPage() {
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState({});
  const [dbStatus, setDbStatus] = useState({});
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Agricultural Officer',
    district: 'Bhopal',
  });
  const [msg, setMsg] = useState('');

  const loadAll = async () => {
    const [uRes, sRes] = await Promise.all([api.get('/auth/users'), api.get('/settings')]);
    setUsers(uRes.data.users || []);
    setSettings(sRes.data.settings || {});
    setDbStatus(sRes.data.dbStatus || {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const createUser = async (e) => {
    e.preventDefault();
    await api.post('/auth/users', newUser);
    setNewUser({ name: '', email: '', password: '', role: 'Agricultural Officer', district: 'Bhopal' });
    setMsg('User created successfully.');
    await loadAll();
  };

  const deleteUser = async (id) => {
    await api.delete(`/auth/users/${id}`);
    await loadAll();
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    await api.put('/settings', settings);
    setMsg('System configuration updated.');
    setTimeout(() => setMsg(''), 3000);
  };

  return (
    <DashboardLayout
      title="Administration & System Settings"
      subtitle="Manage user roles, weather mode, and platform configuration"
    >
      {msg && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
          {msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* System Settings */}
        <form
          onSubmit={saveSettings}
          className="lg:col-span-5 rounded-3xl border border-emerald-800/60 bg-forest-900/85 p-6 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-400">
            <Settings className="h-4 w-4" />
            <span>System Configuration</span>
          </div>

          <div className="rounded-xl bg-forest-950/70 p-3 text-xs text-sage-200">
            Database Mode:{' '}
            <strong className="text-gold-400">
              {dbStatus.mode === 'mongodb' ? 'MongoDB Connected' : 'Seeded Memory Fallback'}
            </strong>
          </div>

          <div>
            <label className="block text-xs text-sage-200 mb-1">Organization Name</label>
            <input
              type="text"
              value={settings.organizationName || ''}
              onChange={(e) => setSettings({ ...settings, organizationName: e.target.value })}
              className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-sage-200 mb-1">Weather Telemetry Mode</label>
            <select
              value={settings.weatherMode || 'auto'}
              onChange={(e) => setSettings({ ...settings, weatherMode: e.target.value })}
              className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
            >
              <option value="auto">Live Open-Meteo API (Auto Fallback)</option>
              <option value="demo">Demonstration Weather Mode</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-sage-200 mb-1">Default Demo Scenario</label>
            <select
              value={settings.defaultDemoScenario || 'moderate'}
              onChange={(e) => setSettings({ ...settings, defaultDemoScenario: e.target.value })}
              className="w-full rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
            >
              <option value="favourable">Scenario 1: Favourable</option>
              <option value="moderate">Scenario 2: Moderate</option>
              <option value="high_risk">Scenario 3: High Risk</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-gold-400 py-2.5 text-xs font-bold text-forest-950 hover:bg-gold-300"
          >
            Save System Settings
          </button>
        </form>

        {/* User Management */}
        <div className="lg:col-span-7 space-y-5">
          <form
            onSubmit={createUser}
            className="rounded-3xl border border-emerald-800/60 bg-forest-900/85 p-6 space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-400">
              <UserPlus className="h-4 w-4" />
              <span>Create Department Account</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
              />
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="rounded-xl border border-emerald-800 bg-forest-950 px-3 py-2 text-xs text-white"
              >
                <option value="Agricultural Officer">Agricultural Officer</option>
                <option value="Administrator">Administrator</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>
            <button
              type="submit"
              className="rounded-full bg-gold-400 px-5 py-2 text-xs font-bold text-forest-950"
            >
              Add User
            </button>
          </form>

          <div className="rounded-3xl border border-emerald-800/60 bg-forest-900/80 p-6 space-y-3">
            <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-gold-400" />
              <span>Registered Accounts ({users.length})</span>
            </h3>
            <div className="space-y-2">
              {users.map((u) => (
                <div
                  key={u._id}
                  className="flex items-center justify-between rounded-2xl border border-emerald-900 bg-forest-950/60 px-4 py-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-white">{u.name}</div>
                    <div className="text-sage-300">
                      {u.email} · <span className="text-gold-400">{u.role}</span> · {u.district}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteUser(u._id)}
                    className="text-rose-400 hover:text-rose-300 p-1"
                    title="Delete User"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
