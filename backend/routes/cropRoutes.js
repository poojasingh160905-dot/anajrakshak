const express = require('express');
const router = express.Router();
const cropController = require('../controllers/cropController');
const { protect, authorizeRoles } = require('../middleware/auth');

router.get('/', protect, cropController.listCrops);
router.post('/', protect, authorizeRoles('Administrator'), cropController.createCrop);
router.put('/:id', protect, authorizeRoles('Administrator'), cropController.updateCrop);

module.exports = router;
