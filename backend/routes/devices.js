const express = require('express');
const {
  getAvailableDevices,
  getMyDevice,
  bindDevice,
  bindDeviceManual,
  unbindDevice,
  updateVolume,
  updateSettings,
  getVolumeHistory,
  resolveAlert,
  skipSetup,
  createDevice,
  getAllDevices,
  deleteDevice
} = require('../controllers/deviceController');
const { protect, isAdminOrAuthority } = require('../middleware/auth');

const router = express.Router();

// Public routes (protected by authentication)
router.use(protect);

// User routes
router.get('/available', getAvailableDevices);
router.get('/my-device', getMyDevice);
router.post('/bind', bindDevice);
router.post('/bind-manual', bindDeviceManual);
router.post('/unbind', unbindDevice);
router.put('/volume', updateVolume);
router.put('/settings', updateSettings);
router.get('/history', getVolumeHistory);
router.put('/alerts/:alertId/resolve', resolveAlert);
router.post('/skip-setup', skipSetup);

// Admin routes
router.post('/admin/create', isAdminOrAuthority, createDevice);
router.get('/admin/all', isAdminOrAuthority, getAllDevices);
router.delete('/admin/:id', isAdminOrAuthority, deleteDevice);

module.exports = router;

