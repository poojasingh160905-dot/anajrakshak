const path = require('path');
const fs = require('fs');
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, getDBStatus } = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const locationRoutes = require('./routes/locationRoutes');
const cropRoutes = require('./routes/cropRoutes');
const intelligenceRoutes = require('./routes/intelligenceRoutes');
const advisoryRoutes = require('./routes/advisoryRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Ensure DB connection attempt on first request (helpful in serverless environments)
app.use(async (req, res, next) => {
  if (!getDBStatus().connected && process.env.MONGODB_URI) {
    await connectDB();
  }
  next();
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'AnajRakshak API',
    timestamp: new Date().toISOString(),
    database: getDBStatus(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api', intelligenceRoutes);
app.use('/api', advisoryRoutes);
app.use('/api', analyticsRoutes);

app.use('/api/*', (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Serve built frontend locally when available (Vercel serves frontend/dist via vercel.json)
const distDir = path.join(__dirname, '..', 'frontend', 'dist');
if (!process.env.VERCEL && fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.use((req, res) => {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
  });
}

app.use((err, req, res, next) => {
  console.error('Unhandled API Error:', err);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB().finally(() => {
    app.listen(PORT, () => {
      console.log(`✔ AnajRakshak Backend running on http://localhost:${PORT}`);
      console.log(`  Database mode: ${getDBStatus().mode}`);
    });
  });
}

module.exports = app;
