import University from '../models/universityModel.js';

/**
 * @desc    Get all universities
 * @route   GET /api/universities
 * @access  Public
 */
const getUniversities = async (req, res, next) => {
  try {
    const universities = await University.find({}).sort({ name: 1 });
    res.json(universities);
  } catch (error) {
    next(error);
  }
};

export { getUniversities };
