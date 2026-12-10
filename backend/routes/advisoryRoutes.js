const express = require('express');
const router = express.Router();
const advisoryController = require('../controllers/advisoryController');
const { protect, authorizeRoles } = require('../middleware/auth');

router.get('/advisories', protect, advisoryController.listAdvisories);
router.post(
  '/advisories/generate',
  protect,
  authorizeRoles('Administrator', 'Agricultural Officer'),
  advisoryController.generateAdvisory
);

router.get('/field-reports', protect, advisoryController.listFieldReports);
router.post(
  '/field-reports',
  protect,
  authorizeRoles('Administrator', 'Agricultural Officer'),
  advisoryController.createFieldReport
);
router.put(
  '/field-reports/:id',
  protect,
  authorizeRoles('Administrator', 'Agricultural Officer'),
  advisoryController.updateFieldReport
);

module.exports = router;
