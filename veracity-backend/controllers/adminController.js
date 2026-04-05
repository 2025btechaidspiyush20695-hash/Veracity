import User from '../models/userModel.js';
import Product from '../models/productModel.js';
import Order from '../models/orderModel.js';
import AdminLog from '../models/adminLogModel.js';

// --- Dashboard APIs ---

/**
 * @desc    Get dashboard metrics & totals
 * @route   GET /api/admin/dashboard
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();

    // Calculate total successful revenue
    const paidOrders = await Order.find({ isPaid: true });
    const totalRevenue = paidOrders.reduce((acc, order) => acc + order.totalAmount, 0);

    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue,
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
};

// --- User Management APIs ---

/**
 * @desc    Get all users with active/blocked filters and pagination
 * @route   GET /api/admin/users
 */
const getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let query = {};
    if (req.query.status === 'blocked') query.isBlocked = true;
    if (req.query.status === 'active') query.isBlocked = false;
    if (req.query.role) query.role = req.query.role; // e.g., Filter "vendors" only

    const users = await User.find(query).select('-password').skip(skip).limit(limit);
    const total = await User.countDocuments(query);

    res.json({ users, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Block or Unblock a user
 * @route   PUT /api/admin/users/:id/block
 */
const toggleBlockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    
    // Safety check: Cannot block another admin easily
    if (user.role === 'admin') {
      res.status(403);
      throw new Error('Action denied: Cannot block another Administrator.');
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    // Log the irreversible admin action securely
    await AdminLog.create({
      adminId: req.user._id,
      action: user.isBlocked ? 'block_user' : 'unblock_user',
      targetId: user._id,
      details: `${req.user.email} changed ${user.email} block status to ${user.isBlocked}`,
    });

    res.json({ message: `User has been successfully ${user.isBlocked ? 'blocked' : 'unblocked'}.`, user });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a user
 * @route   DELETE /api/admin/users/:id
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    if (user.role === 'admin') {
      res.status(403);
      throw new Error('Action denied: Cannot delete an Administrator.');
    }

    await User.findByIdAndDelete(req.params.id);

    await AdminLog.create({
      adminId: req.user._id,
      action: 'delete_user',
      targetId: req.params.id,
      details: `Permanent deletion of user ${user.email}`,
    });

    res.json({ message: 'User deleted permanently.' });
  } catch (error) {
    next(error);
  }
};

// --- Product Management APIs ---

/**
 * @desc    Get all products (Admin View with Approval filter bypasses)
 * @route   GET /api/admin/products
 */
const getAdminProducts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let query = {};
    if (req.query.approvalStatus) query.approvalStatus = req.query.approvalStatus;

    const products = await Product.find(query)
      .populate('createdBy', 'name email businessName')
      .skip(skip)
      .limit(limit);
    const total = await Product.countDocuments(query);

    res.json({ products, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve or Reject Product (Multivendor Control)
 * @route   PUT /api/admin/products/:id/approve
 */
const updateProductApproval = async (req, res, next) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    if (!['approved', 'rejected'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status. Strict options: approved, rejected.');
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    product.approvalStatus = status;
    await product.save();

    await AdminLog.create({
      adminId: req.user._id,
      action: 'approve_product',
      targetId: product._id,
      details: `Product '${product.name}' status updated to ${status}`,
    });

    res.json({ message: `Product ${status} successfully.`, product });
  } catch (error) {
    next(error);
  }
};

// --- Order Management APIs ---

/**
 * @desc    Get all platform orders with status filters
 * @route   GET /api/admin/orders
 */
const getAdminOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let query = {};
    if (req.query.status) query.status = req.query.status;

    const orders = await Order.find(query)
      .populate('user', 'name email')
      .skip(skip)
      .limit(limit);
    const total = await Order.countDocuments(query);

    res.json({ orders, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    next(error);
  }
};

export {
  getDashboardStats,
  getAllUsers,
  toggleBlockUser,
  deleteUser,
  getAdminProducts,
  updateProductApproval,
  getAdminOrders,
};
