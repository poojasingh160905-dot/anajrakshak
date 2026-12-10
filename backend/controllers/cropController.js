const dataStore = require('../services/dataStore');

exports.listCrops = async (req, res) => {
  const crops = await dataStore.listCrops();
  res.json({ crops });
};

exports.createCrop = async (req, res) => {
  const { name, nameHi, suitableDryingConditions, recommendedMoistureInfo, moistureReference, thresholdReference } = req.body;
  if (!name || !suitableDryingConditions || !recommendedMoistureInfo) {
    return res.status(400).json({ message: 'Crop name, drying conditions, and moisture info are required.' });
  }
  const crop = await dataStore.createCrop({
    ...req.body,
    nameHi: nameHi || name,
    moistureReference: moistureReference || 'Administrator configured institutional reference',
    thresholdReference: thresholdReference || 'Administrator configured baseline',
  });
  res.status(201).json({ crop });
};

exports.updateCrop = async (req, res) => {
  const updated = await dataStore.updateCrop(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Crop not found.' });
  res.json({ crop: updated });
};
