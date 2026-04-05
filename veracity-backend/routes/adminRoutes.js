import express from 'express';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  getDashboardStats,
  getAllUsers,
  toggleBlockUser,
  deleteUser,
  getAdminProducts,
  updateProductApproval,
  getAdminOrders
} from '../controllers/adminController.js';

const router = express.Router();

// ALL endpoints inside this router strictly enforce 'protect' (must be logged in) 
// and 'authorizeRoles' (must be specifically Super Admin)
router.use(protect);
router.use(authorizeRoles('admin'));

// Master Dashboard 
router.get('/dashboard', getDashboardStats);

// User Management (Read, Toggle Block, Delete)
router.get('/users', getAllUsers);
router.put('/users/:id/block', toggleBlockUser);
router.delete('/users/:id', deleteUser);

// Platform Catalog Management & Approvals
router.get('/products', getAdminProducts);
router.put('/products/:id/approve', updateProductApproval);

// Global Orders 
router.get('/orders', getAdminOrders);

export default router;
