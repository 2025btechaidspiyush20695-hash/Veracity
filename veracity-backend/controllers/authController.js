import User from '../models/userModel.js';
import Otp from '../models/otpModel.js';
import generateToken from '../utils/generateToken.js';
import sendEmail from '../utils/sendEmail.js';
import mongoose from 'mongoose';
import University from '../models/universityModel.js';
import { OAuth2Client } from 'google-auth-library';

/**
 * @desc    Send OTP to email
 * @route   POST /api/auth/send-otp
 * @access  Public
 */
const sendOtp = async (req, res, next) => {
  try {
    const { email, type } = req.body;
    if (!email) {
      res.status(400);
      throw new Error('Email is required');
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // delete existing OTPs for this email to prevent confusion
    await Otp.deleteMany({ email });
    await Otp.create({ email, otp });

    let subject = 'Your Verification Code';
    let message = `<p>Your verification code is <strong>${otp}</strong>. It expires in 10 minutes.</p>`;

    if (type === 'register') {
      subject = 'Verify Your Account - Veracity';
      message = `<p>Welcome to Veracity! Your account verification code is <strong>${otp}</strong>. Please do not share this with anyone.</p>`;
    } else if (type === 'forgot_password') {
      subject = 'Password Reset Code - Veracity';
      message = `<p>You requested a password reset. Your OTP is <strong>${otp}</strong>. It expires in 10 minutes.</p>`;
    } else if (type === 'login') {
      subject = 'Login Code - Veracity';
      message = `<p>Your login OTP is <strong>${otp}</strong>. It expires in 10 minutes.</p>`;
    }

    const html = `
      <div style="max-width:520px;margin:0 auto;font-family:'Segoe UI',Arial,sans-serif;background:#111;border:1px solid #222;border-radius:16px;overflow:hidden;color:#fff;">
        <div style="background:linear-gradient(135deg,#ff6b35,#f7455d);padding:32px;text-align:center;">
          <h1 style="margin:0;font-size:24px;font-weight:900;">Veracity</h1>
          <p style="margin:8px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">Verification Required</p>
        </div>
        <div style="padding:32px;">
          ${message}
          <div style="text-align:center;margin:28px 0;">
            <span style="display:inline-block;background:#222;color:#ff6b35;padding:12px 24px;font-size:24px;font-weight:bold;letter-spacing:4px;border-radius:8px;">${otp}</span>
          </div>
        </div>
      </div>
    `;

    await sendEmail({
      to: email,
      subject,
      html,
    });

    res.status(200).json({ message: 'OTP sent successfully!' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Register a new user with OTP
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, otp, university } = req.body;

    if (!otp) {
      res.status(400);
      throw new Error('OTP is required for registration.');
    }

    const validOtp = await Otp.findOne({ email, otp });
    if (!validOtp) {
      res.status(400);
      throw new Error('Invalid or expired OTP.');
    }

    let finalUniversityId = university;
    if (university && !mongoose.Types.ObjectId.isValid(university)) {
      let existingUni = await University.findOne({ name: { $regex: new RegExp(`^${university}$`, 'i') } });
      if (existingUni) {
        finalUniversityId = existingUni._id;
      } else {
        const newUni = await University.create({ name: university });
        finalUniversityId = newUni._id;
      }
    }

    if (!finalUniversityId) {
      res.status(400);
      throw new Error('University selection is required.');
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists. Duplicate email found.');
    }

    if (password && password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long.');
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'customer',
      university: finalUniversityId,
    });

    if (user) {
      await Otp.deleteMany({ email }); // Clear OTP
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        addresses: user.addresses,
        role: user.role,
        university: user.university,
        points: user.points,
        companyName: user.companyName || '',
        businessType: user.businessType || '',
        sellerState: user.sellerState || '',
        token: generateToken(user._id),
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data provided.');
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate User & get token (Login via Password or OTP)
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      res.status(404);
      throw new Error('No account found with this email.');
    }

    if (otp) {
      // OTP Login
      const validOtp = await Otp.findOne({ email, otp });
      if (!validOtp) {
        res.status(400);
        throw new Error('Invalid or expired OTP.');
      }
      await Otp.deleteMany({ email }); // Clear OTP
    } else {
      // Password Login
      if (!password || !(await user.matchPassword(password))) {
        res.status(401);
        throw new Error('Invalid email or password.');
      }
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      addresses: user.addresses,
      role: user.role,
      university: user.university,
      points: user.points,
      companyName: user.companyName || '',
      businessType: user.businessType || '',
      sellerState: user.sellerState || '',
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged in user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404);
      throw new Error('User not found.');
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      if (req.body.phone !== undefined) user.phone = req.body.phone;
      if (req.body.addresses) user.addresses = req.body.addresses;
      
      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        addresses: updatedUser.addresses,
        role: updatedUser.role,
        university: updatedUser.university,
        points: updatedUser.points,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404);
      throw new Error('User not found.');
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset password using OTP
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, password } = req.body;
    
    if (!password || password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long.');
    }

    const validOtp = await Otp.findOne({ email, otp });
    if (!validOtp) {
      res.status(400);
      throw new Error('Invalid or expired OTP.');
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }

    user.password = password;
    await user.save();
    
    await Otp.deleteMany({ email }); // Clear OTP

    res.json({ message: 'Password reset successfully!' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Sync user points
 * @route   PUT /api/auth/profile/sync-points
 * @access  Private
 */
const syncPoints = async (req, res, next) => {
  try {
    const { pointsToAdd } = req.body;
    if (!pointsToAdd || pointsToAdd <= 0) {
      res.status(400);
      throw new Error('Valid pointsToAdd is required.');
    }
    const user = await User.findById(req.user._id);
    if (user) {
      user.points += pointsToAdd;
      const updatedUser = await user.save();
      res.json({
        points: updatedUser.points,
        message: 'Points synced successfully'
      });
    } else {
      res.status(404);
      throw new Error('User not found.');
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate with Google
 * @route   POST /api/auth/google
 * @access  Public
 */
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || '659295448685-2n0o7141ja9a6jvm730e443kgn2fkdup.apps.googleusercontent.com');

const googleLogin = async (req, res, next) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      res.status(400);
      throw new Error('Google identity token is required.');
    }

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID || '659295448685-2n0o7141ja9a6jvm730e443kgn2fkdup.apps.googleusercontent.com',
    });
    
    const payload = ticket.getPayload();
    const { email, name, picture, sub } = payload; // sub is the Google user ID

    let user = await User.findOne({ email });

    if (!user) {
      // Create user if they don't exist
      user = await User.create({
        name,
        email,
        password: `GOOGLE_${sub}_${Date.now()}`, // Random strong dummy password
        phone: '', 
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      addresses: user.addresses,
      role: user.role,
      university: user.university,
      points: user.points,
      companyName: user.companyName || '',
      businessType: user.businessType || '',
      sellerState: user.sellerState || '',
      token: generateToken(user._id),
      isNewUser: !user.phone || !user.university
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upgrade user to vendor
 * @route   PUT /api/auth/upgrade-to-vendor
 * @access  Private
 */
const upgradeToVendor = async (req, res, next) => {
  try {
    const { companyName, businessType, sellerState } = req.body;
    
    if (!companyName || !businessType || !sellerState) {
      res.status(400);
      throw new Error('Please provide all required business details.');
    }

    const user = await User.findById(req.user._id);

    if (user) {
      user.role = 'vendor';
      user.companyName = companyName;
      user.businessType = businessType;
      user.sellerState = sellerState;

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        addresses: updatedUser.addresses,
        role: updatedUser.role,
        university: updatedUser.university,
        companyName: updatedUser.companyName,
        businessType: updatedUser.businessType,
        sellerState: updatedUser.sellerState,
        points: updatedUser.points,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404);
      throw new Error('User not found.');
    }
  } catch (error) {
    next(error);
  }
};

export { sendOtp, registerUser, loginUser,  getUserProfile,
  updateUserProfile,
  resetPassword,
  syncPoints,
  googleLogin,
  upgradeToVendor,
};
