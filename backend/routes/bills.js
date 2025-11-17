const express = require('express');
const {
  getMyBills,
  getBill,
  createPaymentIntent,
  confirmPayment,
  getPaymentHistory,
  getAllBills,
  generateReceipt,
  createPayment,
  markBillAsPaid
} = require('../controllers/billingController');
const { protect, isAdminOrAuthority } = require('../middleware/auth');

const router = express.Router();

// Public routes (protected by authentication)
router.use(protect);

// User routes
router.get('/my-bills', getMyBills);
router.get('/payment-history', getPaymentHistory);
router.get('/:id', getBill);
router.post('/payment', createPayment);
router.put('/:id/mark-paid', markBillAsPaid);
router.post('/:id/payment-intent', createPaymentIntent);
router.post('/:id/confirm-payment', confirmPayment);
router.get('/:id/receipt', generateReceipt);

// Admin/Authority routes
router.get('/', isAdminOrAuthority, getAllBills);

module.exports = router;
