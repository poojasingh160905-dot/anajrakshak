const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect, authorizeRoles } = require('../middleware/auth');

router.get('/demo/overview', analyticsController.getPublicDemoOverview);
router.get('/dashboard/analytics', protect, analyticsController.getDashboardAnalytics);
router.get('/reports/export.csv', protect, analyticsController.exportReportsCSV);
router.get('/settings', protect, analyticsController.getSettings);
router.put('/settings', protect, authorizeRoles('Administrator'), analyticsController.updateSettings);

module.exports = router;
