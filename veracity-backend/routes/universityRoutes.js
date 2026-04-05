import express from 'express';
import { getUniversities } from '../controllers/universityController.js';

const router = express.Router();

router.route('/').get(getUniversities);

export default router;
