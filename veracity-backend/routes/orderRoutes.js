import express from 'express';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  createOrder,
  createRazorpayOrder,
  verifyPayment,
  updateOrderStatus,
  updateOrderItemStatus,
  getMyOrders,
  getVendorDashboardStats,
  cancelOrder
} from '../controllers/orderController.js';

const router = express.Router();

// Strict security: Only Logged in Users
router.use(protect);

// Customer endpoints
router.post('/', createOrder);
router.get('/myorders', getMyOrders);
router.post('/:id/pay', createRazorpayOrder);
router.post('/:id/verify', verifyPayment);
router.put('/:id/cancel', cancelOrder);

// Super-Admin endpoints
router.put('/:id/status', authorizeRoles('admin', 'vendor'), updateOrderStatus);

// Vendor endpoints for individual items
router.put('/:orderId/item/:itemId/status', authorizeRoles('admin', 'vendor'), updateOrderItemStatus);

// Vendor endpoints
router.get('/vendor/stats', authorizeRoles('vendor', 'admin'), getVendorDashboardStats);

export default router;
