import express from 'express';

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Backend server is healthy and running smoothly.',
    timestamp: new Date().toISOString()
  });
});

export default router;
