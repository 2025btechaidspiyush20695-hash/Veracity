import express from 'express';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getVendorProducts,
} from '../controllers/productController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// --- Public Endpoints ---
router.get('/', getProducts);
router.get('/:idOrSlug', getProductById);


// --- Protected Endpoints (Admin & Vendor Only) ---
// Note: We use the protect middleware FIRST, then role authorization SECOND

router.get(
  '/vendor/my-products',
  protect,
  authorizeRoles('vendor', 'admin'),
  getVendorProducts
);

router.post(
  '/',
  protect,
  authorizeRoles('admin', 'vendor'),
  createProduct
);

router.put(
  '/:id',
  protect,
  authorizeRoles('admin', 'vendor'),
  updateProduct
);

router.delete(
  '/:id',
  protect,
  authorizeRoles('admin', 'vendor'),
  deleteProduct
);

export default router;
