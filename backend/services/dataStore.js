const mongoose = require('mongoose');
const { getDBStatus } = require('../config/db');
const { createInitialSeedData } = require('./seedData');

const User = require('../models/User');
const Location = require('../models/Location');
const Crop = require('../models/Crop');
const WeatherRecord = require('../models/WeatherRecord');
const RiskPrediction = require('../models/RiskPrediction');
const Advisory = require('../models/Advisory');
const FieldReport = require('../models/FieldReport');
const AlertHistory = require('../models/AlertHistory');

let memoryStore = null;
let seededMongo = false;

function getMemoryStore() {
  if (!memoryStore) {
    memoryStore = createInitialSeedData();
  }
  return memoryStore;
}

function isMongoReady() {
  return mongoose.connection.readyState === 1;
}

async function ensureMongoSeeded() {
  if (!isMongoReady() || seededMongo) return;
  seededMongo = true;
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) return;

    const seed = createInitialSeedData();
    const idMap = new Map();

    for (const u of seed.users) {
      const doc = await User.create({
        name: u.name,
        email: u.email,
        passwordHash: u.passwordHash,
        role: u.role,
        district: u.district,
        department: u.department,
        active: u.active,
      });
      idMap.set(u._id, doc._id);
    }

    for (const l of seed.locations) {
      const doc = await Location.create({
        state: l.state,
        district: l.district,
        block: l.block,
        village: l.village,
        latitude: l.latitude,
        longitude: l.longitude,
        isDemo: l.isDemo,
        notes: l.notes,
      });
      idMap.set(l._id, doc._id);
    }

    for (const c of seed.crops) {
      const doc = await Crop.create({
        name: c.name,
        nameHi: c.nameHi,
        season: c.season,
        suitableDryingConditions: c.suitableDryingConditions,
        suitableDryingConditionsHi: c.suitableDryingConditionsHi,
        recommendedMoistureInfo: c.recommendedMoistureInfo,
        moistureReference: c.moistureReference,
        precautions: c.precautions,
        precautionsHi: c.precautionsHi,
        riskThresholds: c.riskThresholds,
        thresholdReference: c.thresholdReference,
      });
      idMap.set(c._id, doc._id);
    }

    for (const w of seed.weatherRecords) {
      const doc = await WeatherRecord.create({
        ...w,
        _id: undefined,
        location: idMap.get(w.location),
      });
      idMap.set(w._id, doc._id);
    }

    for (const p of seed.riskPredictions) {
      const doc = await RiskPrediction.create({
        ...p,
        _id: undefined,
        location: idMap.get(p.location),
        crop: idMap.get(p.crop),
        weatherRecord: idMap.get(p.weatherRecord),
      });
      idMap.set(p._id, doc._id);
    }

    for (const a of seed.advisories) {
      await Advisory.create({
        ...a,
        _id: undefined,
        location: idMap.get(a.location),
        crop: idMap.get(a.crop),
        riskPrediction: idMap.get(a.riskPrediction),
      });
    }

    for (const f of seed.fieldReports) {
      await FieldReport.create({
        ...f,
        _id: undefined,
        location: idMap.get(f.location),
        crop: idMap.get(f.crop),
      });
    }

    for (const al of seed.alerts) {
      await AlertHistory.create({
        ...al,
        _id: undefined,
        location: idMap.get(al.location),
      });
    }

    console.log('✔ Seeded MongoDB database with AnajRakshak demonstration data.');
  } catch (err) {
    console.warn('Mongo seed notice:', err.message);
  }
}

function genId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

const dataStore = {
  status: () => getDBStatus(),

  // --- USERS ---
  async findUserByEmail(email) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return User.findOne({ email: email.toLowerCase() }).lean();
    }
    return getMemoryStore().users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async findUserById(id) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      if (!mongoose.isValidObjectId(id)) return null;
      return User.findById(id).select('-passwordHash').lean();
    }
    const u = getMemoryStore().users.find((x) => x._id === id);
    if (!u) return null;
    const { passwordHash, ...safe } = u;
    return safe;
  },

  async listUsers() {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return User.find().select('-passwordHash').sort({ createdAt: -1 }).lean();
    }
    return getMemoryStore().users.map(({ passwordHash, ...safe }) => safe);
  },

  async createUser(payload) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      const doc = await User.create(payload);
      const obj = doc.toObject();
      delete obj.passwordHash;
      return obj;
    }
    const item = { _id: genId('usr'), ...payload, active: payload.active ?? true, createdAt: new Date().toISOString() };
    getMemoryStore().users.unshift(item);
    const { passwordHash, ...safe } = item;
    return safe;
  },

  async updateUser(id, updates) {
    if (isMongoReady()) {
      return User.findByIdAndUpdate(id, updates, { new: true }).select('-passwordHash').lean();
    }
    const store = getMemoryStore();
    const idx = store.users.findIndex((u) => u._id === id);
    if (idx === -1) return null;
    store.users[idx] = { ...store.users[idx], ...updates };
    const { passwordHash, ...safe } = store.users[idx];
    return safe;
  },

  async deleteUser(id) {
    if (isMongoReady()) {
      return User.findByIdAndDelete(id).lean();
    }
    const store = getMemoryStore();
    const idx = store.users.findIndex((u) => u._id === id);
    if (idx === -1) return null;
    return store.users.splice(idx, 1)[0];
  },

  // --- LOCATIONS ---
  async listLocations(filters = {}) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      const q = {};
      if (filters.state) q.state = filters.state;
      if (filters.district) q.district = filters.district;
      if (filters.block) q.block = filters.block;
      return Location.find(q).sort({ district: 1, village: 1 }).lean();
    }
    return getMemoryStore().locations.filter((l) => {
      if (filters.state && l.state !== filters.state) return false;
      if (filters.district && l.district !== filters.district) return false;
      if (filters.block && l.block !== filters.block) return false;
      return true;
    });
  },

  async getLocationById(id) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      if (!mongoose.isValidObjectId(id)) return null;
      return Location.findById(id).lean();
    }
    return getMemoryStore().locations.find((l) => l._id === id) || null;
  },

  async createLocation(payload) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return (await Location.create(payload)).toObject();
    }
    const item = { _id: genId('loc'), ...payload, createdAt: new Date().toISOString() };
    getMemoryStore().locations.push(item);
    return item;
  },

  async updateLocation(id, updates) {
    if (isMongoReady()) {
      return Location.findByIdAndUpdate(id, updates, { new: true }).lean();
    }
    const store = getMemoryStore();
    const idx = store.locations.findIndex((l) => l._id === id);
    if (idx === -1) return null;
    store.locations[idx] = { ...store.locations[idx], ...updates };
    return store.locations[idx];
  },

  async deleteLocation(id) {
    if (isMongoReady()) {
      return Location.findByIdAndDelete(id).lean();
    }
    const store = getMemoryStore();
    const idx = store.locations.findIndex((l) => l._id === id);
    if (idx === -1) return null;
    return store.locations.splice(idx, 1)[0];
  },

  // --- CROPS ---
  async listCrops() {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return Crop.find().sort({ name: 1 }).lean();
    }
    return getMemoryStore().crops;
  },

  async getCropById(id) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      if (mongoose.isValidObjectId(id)) return Crop.findById(id).lean();
      return Crop.findOne({ name: new RegExp(`^${id}$`, 'i') }).lean();
    }
    return getMemoryStore().crops.find((c) => c._id === id || c.name.toLowerCase() === String(id).toLowerCase()) || null;
  },

  async createCrop(payload) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return (await Crop.create(payload)).toObject();
    }
    const item = { _id: genId('crop'), ...payload, createdAt: new Date().toISOString() };
    getMemoryStore().crops.push(item);
    return item;
  },

  async updateCrop(id, updates) {
    if (isMongoReady()) {
      return Crop.findByIdAndUpdate(id, updates, { new: true }).lean();
    }
    const store = getMemoryStore();
    const idx = store.crops.findIndex((c) => c._id === id);
    if (idx === -1) return null;
    store.crops[idx] = { ...store.crops[idx], ...updates };
    return store.crops[idx];
  },

  // --- WEATHER ---
  async listWeatherRecords() {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return WeatherRecord.find().sort({ recordedAt: -1 }).limit(100).lean();
    }
    return getMemoryStore().weatherRecords;
  },

  async saveWeatherRecord(payload) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return (await WeatherRecord.create(payload)).toObject();
    }
    const item = { _id: genId('wrec'), ...payload, recordedAt: new Date().toISOString() };
    getMemoryStore().weatherRecords.unshift(item);
    return item;
  },

  // --- PREDICTIONS ---
  async listPredictions() {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return RiskPrediction.find().sort({ createdAt: -1 }).limit(150).lean();
    }
    return getMemoryStore().riskPredictions;
  },

  async savePrediction(payload) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return (await RiskPrediction.create(payload)).toObject();
    }
    const item = { _id: genId('pred'), ...payload, createdAt: new Date().toISOString() };
    getMemoryStore().riskPredictions.unshift(item);
    return item;
  },

  // --- ADVISORIES ---
  async listAdvisories() {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return Advisory.find().sort({ createdAt: -1 }).limit(150).lean();
    }
    return getMemoryStore().advisories;
  },

  async createAdvisory(payload) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return (await Advisory.create(payload)).toObject();
    }
    const item = { _id: genId('adv'), ...payload, createdAt: new Date().toISOString() };
    getMemoryStore().advisories.unshift(item);
    return item;
  },

  // --- FIELD REPORTS ---
  async listFieldReports() {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return FieldReport.find().sort({ createdAt: -1 }).limit(150).lean();
    }
    return getMemoryStore().fieldReports;
  },

  async createFieldReport(payload) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return (await FieldReport.create(payload)).toObject();
    }
    const item = { _id: genId('fld'), ...payload, createdAt: new Date().toISOString() };
    getMemoryStore().fieldReports.unshift(item);
    return item;
  },

  async updateFieldReport(id, updates) {
    if (isMongoReady()) {
      return FieldReport.findByIdAndUpdate(id, updates, { new: true }).lean();
    }
    const store = getMemoryStore();
    const idx = store.fieldReports.findIndex((f) => f._id === id);
    if (idx === -1) return null;
    store.fieldReports[idx] = { ...store.fieldReports[idx], ...updates };
    return store.fieldReports[idx];
  },

  // --- ALERTS ---
  async listAlerts() {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return AlertHistory.find().sort({ createdAt: -1 }).limit(100).lean();
    }
    return getMemoryStore().alerts;
  },

  async createAlert(payload) {
    if (isMongoReady()) {
      await ensureMongoSeeded();
      return (await AlertHistory.create(payload)).toObject();
    }
    const item = { _id: genId('alt'), ...payload, createdAt: new Date().toISOString() };
    getMemoryStore().alerts.unshift(item);
    return item;
  },

  // --- SETTINGS ---
  getSettings() {
    return getMemoryStore().settings;
  },

  updateSettings(updates) {
    const store = getMemoryStore();
    store.settings = { ...store.settings, ...updates };
    return store.settings;
  },
};

module.exports = dataStore;
