import express from 'express';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { sendMessage, getSellerMessages, getBuyerMessages, replyToMessage, markMessageRead } from '../controllers/messageController.js';

const router = express.Router();

router.use(protect);

router.post('/', sendMessage);
router.get('/buyer', getBuyerMessages);
router.get('/seller', authorizeRoles('vendor', 'admin'), getSellerMessages);
router.post('/:id/reply', replyToMessage);
router.put('/:id/read', markMessageRead); // Removed authorizeRoles so buyers can also mark read

export default router;
