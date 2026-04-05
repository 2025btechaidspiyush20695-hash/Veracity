import express from 'express';
import {
  sendOtp,
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  resetPassword,
  syncPoints,
  googleLogin,
  upgradeToVendor,
} from '../controllers/authController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public Routes
router.post('/google', googleLogin);
router.post('/send-otp', sendOtp);
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/reset-password', resetPassword);

// Protected User Routes
router.get('/me', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.put('/profile/sync-points', protect, syncPoints);
router.put('/upgrade-to-vendor', protect, upgradeToVendor);

// Admin restricted route Example
router.get('/admin-dashboard', protect, authorizeRoles('admin', 'vendor'), (req, res) => {
  res.status(200).json({ message: 'Welcome to the protected dashboard area.'});
});

export default router;
