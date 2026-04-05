import express from 'express';
import multer from 'multer';
import path from 'path';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(
      null,
      `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

function checkFileType(file, cb) {
  const filetypes = /jpg|jpeg|png|webp/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb('Images only!');
  }
}

const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});


/**
 * @desc    Upload product images (Multiple)
 * @route   POST /api/upload
 * @access  Private (Admin/Vendor ONLY)
 */
router.post('/', protect, authorizeRoles('admin', 'vendor'), upload.array('images', 5), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No images were uploaded.' });
    }
    // Extract the local URLs
    const imageUrls = req.files.map(file => `/${file.path.replace(/\\/g, '/')}`);
    res.json({
      message: 'Images uploaded securely into local storage.',
      imageUrls,
    });
  } catch (error) {
    res.status(500).json({ message: 'Image upload failed globally.', error: error.message });
  }
});

export default router;
