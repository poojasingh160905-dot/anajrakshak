require('dotenv').config();
const { connectDB } = require('./config/db');
const dataStore = require('./services/dataStore');

(async () => {
  const connected = await connectDB();
  if (!connected) {
    console.log('MongoDB is not running locally. Seeded in-memory store will be used automatically.');
    process.exit(0);
  }
  await dataStore.listLocations();
  await dataStore.listCrops();
  await dataStore.listUsers();
  console.log('✔ AnajRakshak database seed check complete.');
  process.exit(0);
})();
