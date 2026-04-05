import Payout from '../models/payoutModel.js';
import User from '../models/userModel.js';
import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';
import bcrypt from 'bcryptjs';

const PLATFORM_COMMISSION = 0.10; // 10% platform charge on every sale

/**
 * @desc    Set or Update Payment PIN (hashed)
 * @route   POST /api/payouts/set-pin
 * @access  Private (Vendor)
 */
const setPaymentPin = async (req, res, next) => {
  try {
    const { pin, currentPin } = req.body;

    if (!pin || pin.length < 4 || pin.length > 6) {
      res.status(400);
      throw new Error('PIN must be 4 to 6 digits.');
    }

    if (!/^\d+$/.test(pin)) {
      res.status(400);
      throw new Error('PIN must contain only numbers.');
    }

    const user = await User.findById(req.user._id);

    // If PIN already exists, verify old PIN first
    if (user.paymentPin) {
      if (!currentPin) {
        res.status(400);
        throw new Error('Current PIN is required to update your payment PIN.');
      }
      const isMatch = await bcrypt.compare(currentPin, user.paymentPin);
      if (!isMatch) {
        res.status(401);
        throw new Error('Current PIN is incorrect.');
      }
    }

    // Hash the new PIN
    const salt = await bcrypt.genSalt(10);
    const hashedPin = await bcrypt.hash(pin, salt);

    user.paymentPin = hashedPin;
    await user.save();

    res.json({ message: 'Payment PIN set successfully.', hasPIN: true });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify Payment PIN (for transaction authorization)
 * @route   POST /api/payouts/verify-pin
 * @access  Private (Vendor)
 */
const verifyPaymentPin = async (req, res, next) => {
  try {
    const { pin } = req.body;
    const user = await User.findById(req.user._id);

    if (!user.paymentPin) {
      res.status(400);
      throw new Error('No payment PIN set. Please set a PIN first.');
    }

    const isMatch = await bcrypt.compare(pin, user.paymentPin);
    if (!isMatch) {
      res.status(401);
      throw new Error('Incorrect payment PIN.');
    }

    res.json({ verified: true, message: 'PIN verified successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get vendor earnings summary (aggregated from orders)
 * @route   GET /api/payouts/earnings
 * @access  Private (Vendor)
 */
const getVendorEarnings = async (req, res, next) => {
  try {
    const vendorId = req.user._id;

    // Aggregate all paid orders containing this vendor's products
    const items = await Order.aggregate([
      { $match: { isPaid: true } },
      { $unwind: "$orderItems" },
      {
        $lookup: {
          from: "products",
          localField: "orderItems.product",
          foreignField: "_id",
          as: "productInfo"
        }
      },
      { $unwind: { path: "$productInfo", preserveNullAndEmptyArrays: false } },
      { $match: { "productInfo.createdBy": vendorId } },
    ]);

    let totalSales = 0;
    let totalOrders = new Set();

    items.forEach((item) => {
      const rev = item.orderItems.price * item.orderItems.qty;
      totalSales += rev;
      totalOrders.add(item._id.toString());
    });

    const platformCharges = Math.round(totalSales * PLATFORM_COMMISSION);
    const netEarnings = totalSales - platformCharges;

    // Get total withdrawn amount from payouts
    const payouts = await Payout.find({ vendor: vendorId, status: { $in: ['completed', 'processing', 'pending'] } });
    const totalWithdrawn = payouts
      .filter(p => p.status === 'completed')
      .reduce((sum, p) => sum + p.netAmount, 0);
    const pendingWithdrawals = payouts
      .filter(p => p.status === 'pending' || p.status === 'processing')
      .reduce((sum, p) => sum + p.netAmount, 0);

    const availableBalance = netEarnings - totalWithdrawn - pendingWithdrawals;

    // Update user record for quick reference
    await User.findByIdAndUpdate(vendorId, {
      totalEarnings: netEarnings,
      totalWithdrawn,
      availableBalance: Math.max(0, availableBalance),
    });

    const user = await User.findById(vendorId);

    res.json({
      totalSales,
      platformCharges,
      platformRate: `${PLATFORM_COMMISSION * 100}%`,
      netEarnings,
      totalWithdrawn,
      pendingWithdrawals,
      availableBalance: Math.max(0, availableBalance),
      totalOrders: totalOrders.size,
      hasPIN: !!user.paymentPin,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Request a payout / withdrawal
 * @route   POST /api/payouts/request
 * @access  Private (Vendor)
 */
const requestPayout = async (req, res, next) => {
  try {
    const { amount, bankDetails, pin } = req.body;
    const vendorId = req.user._id;

    // Step 1: Verify payment PIN
    const user = await User.findById(vendorId);

    if (!user.paymentPin) {
      res.status(400);
      throw new Error('Please set a payment PIN before requesting withdrawals.');
    }

    const pinMatch = await bcrypt.compare(pin, user.paymentPin);
    if (!pinMatch) {
      res.status(401);
      throw new Error('Incorrect payment PIN. Transaction denied.');
    }

    // Step 2: Validate amount
    if (!amount || amount < 100) {
      res.status(400);
      throw new Error('Minimum payout amount is ₹100.');
    }

    // Step 3: Validate bank details
    if (!bankDetails?.accountName || !bankDetails?.accountNumber || !bankDetails?.ifscCode) {
      res.status(400);
      throw new Error('Complete bank details are required (Account Name, Number, IFSC Code).');
    }

    // Step 4: Check available balance
    // Re-calculate available balance to prevent race conditions
    const items = await Order.aggregate([
      { $match: { isPaid: true } },
      { $unwind: "$orderItems" },
      {
        $lookup: {
          from: "products",
          localField: "orderItems.product",
          foreignField: "_id",
          as: "productInfo"
        }
      },
      { $unwind: { path: "$productInfo", preserveNullAndEmptyArrays: false } },
      { $match: { "productInfo.createdBy": vendorId } },
    ]);

    let totalSales = 0;
    items.forEach((item) => {
      totalSales += item.orderItems.price * item.orderItems.qty;
    });

    const netEarnings = totalSales - Math.round(totalSales * PLATFORM_COMMISSION);
    const existingPayouts = await Payout.find({
      vendor: vendorId,
      status: { $in: ['completed', 'processing', 'pending'] }
    });
    const totalAllocated = existingPayouts.reduce((sum, p) => sum + p.netAmount, 0);
    const availableBalance = netEarnings - totalAllocated;

    if (amount > availableBalance) {
      res.status(400);
      throw new Error(`Insufficient balance. Available: ₹${availableBalance.toLocaleString()}`);
    }

    // Step 5: Create payout request
    const payout = new Payout({
      vendor: vendorId,
      amount: amount,
      platformCharge: 0, // Already deducted from earnings
      netAmount: amount,
      bankDetails,
      status: 'pending',
    });

    const createdPayout = await payout.save();

    // Update user balance
    await User.findByIdAndUpdate(vendorId, {
      availableBalance: Math.max(0, availableBalance - amount),
    });

    res.status(201).json({
      message: 'Payout request submitted successfully! Funds will be transferred within 3-5 business days.',
      payout: createdPayout,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get payout/withdrawal history
 * @route   GET /api/payouts/history
 * @access  Private (Vendor)
 */
const getPayoutHistory = async (req, res, next) => {
  try {
    const payouts = await Payout.find({ vendor: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(payouts);
  } catch (error) {
    next(error);
  }
};

export { setPaymentPin, verifyPaymentPin, getVendorEarnings, requestPayout, getPayoutHistory };
