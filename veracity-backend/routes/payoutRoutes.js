import express from 'express';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  setPaymentPin,
  verifyPaymentPin,
  getVendorEarnings,
  requestPayout,
  getPayoutHistory,
} from '../controllers/payoutController.js';

const router = express.Router();

// All payout routes require authentication + vendor/admin role
router.use(protect);
router.use(authorizeRoles('vendor', 'admin'));

// PIN Management
router.post('/set-pin', setPaymentPin);
router.post('/verify-pin', verifyPaymentPin);

// Earnings & Payouts
router.get('/earnings', getVendorEarnings);
router.post('/request', requestPayout);
router.get('/history', getPayoutHistory);

export default router;
