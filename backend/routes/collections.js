const express = require('express');
const {
  createCollectionRequest,
  getMyCollectionRequests,
  getCollectionRequest,
  updateCollectionRequest,
  cancelCollectionRequest,
  deleteCollectionRequest,
  getAllCollectionRequests,
  assignDriver,
  acceptCollectionRequest,
  declineCollectionRequest,
  getBinTag,
  updateBinVolume,
  updateBinSettings,
  resolveBinAlert,
  createBinTag,
  scanUserQR,
  completeCollection
} = require('../controllers/collectionController');
const { protect, isAdminOrAuthority } = require('../middleware/auth');

const router = express.Router();

// Public routes (protected by authentication)
router.use(protect);

// User routes
router.post('/', createCollectionRequest);
router.get('/my-requests', getMyCollectionRequests);
router.get('/:id', getCollectionRequest);
router.put('/:id', updateCollectionRequest);
router.put('/:id/cancel', cancelCollectionRequest);
router.delete('/:id', deleteCollectionRequest);

// Bin Tag / IoT Device routes
router.post('/create-bin-tag', createBinTag);
router.get('/bin-tag/:tagCode', getBinTag);
router.put('/bin-tag/:tagCode/volume', updateBinVolume);
router.put('/bin-tag/:tagCode/settings', updateBinSettings);
router.put('/bin-tag/:tagCode/alerts/:alertId/resolve', resolveBinAlert);

// Admin/Authority routes
router.get('/', isAdminOrAuthority, getAllCollectionRequests);
router.get('/scan-user-qr/:qrCode', isAdminOrAuthority, scanUserQR);
router.put('/:id/assign', isAdminOrAuthority, assignDriver);
router.put('/:id/accept', isAdminOrAuthority, acceptCollectionRequest);
router.put('/:id/decline', isAdminOrAuthority, declineCollectionRequest);
router.put('/:id/complete', isAdminOrAuthority, completeCollection);

module.exports = router;
