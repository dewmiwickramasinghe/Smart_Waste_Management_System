const express = require('express');
const {
  getRecyclingComposition,
  getZoneInsights,
  exportToPDF,
  exportToCSV
} = require('../controllers/analyticsController');
const { protect, isAdminOrAuthority } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication and admin/authority role
router.use(protect);
router.use(isAdminOrAuthority);

// Analytics routes
router.get('/recycling-composition', getRecyclingComposition);
router.get('/zone-insights', getZoneInsights);

// Export routes
router.get('/export-pdf', exportToPDF);
router.get('/export-csv', exportToCSV);

module.exports = router;