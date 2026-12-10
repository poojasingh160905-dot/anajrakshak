const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');
const { protect, authorizeRoles } = require('../middleware/auth');

router.get('/', protect, locationController.listLocations);
router.post('/', protect, authorizeRoles('Administrator'), locationController.createLocation);
router.put('/:id', protect, authorizeRoles('Administrator'), locationController.updateLocation);
router.delete('/:id', protect, authorizeRoles('Administrator'), locationController.deleteLocation);
router.get('/:id/weather', protect, locationController.getLocationWeather);

module.exports = router;
