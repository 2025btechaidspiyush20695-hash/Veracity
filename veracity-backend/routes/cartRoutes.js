import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
} from '../controllers/cartController.js';

const router = express.Router();

// Strict security: ALL cart methods require Authentication
router.use(protect);

router.route('/')
  .get(getCart)
  .post(addToCart);

router.route('/:productId')
  .put(updateCartItemQuantity)
  .delete(removeFromCart);

export default router;
