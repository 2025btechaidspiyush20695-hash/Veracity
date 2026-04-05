import express from 'express';
import { toggleWishlist, getWishlist } from '../controllers/wishlistController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Wishlists strictly tie explicitly to the Auth payload!
router.use(protect);
router.route('/').get(getWishlist).post(toggleWishlist);

export default router;
