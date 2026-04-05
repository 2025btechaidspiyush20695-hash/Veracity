import jwt from 'jsonwebtoken';

/**
 * Generate a JSON Web Token
 * @param {ObjectId} userId - User's database ID
 * @returns {String} JWT Token
 */
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

export default generateToken;
