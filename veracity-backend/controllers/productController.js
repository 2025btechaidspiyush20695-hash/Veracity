import Product from '../models/productModel.js';
import Category from '../models/categoryModel.js';

/**
 * @desc    Create a new product
 * @route   POST /api/products
 * @access  Private (Admin/Vendor ONLY)
 */
const createProduct = async (req, res, next) => {
  try {
    let {
      name, slug, description, price, category, subcategory, brand, images, stock
    } = req.body;

    // Auto-generate slug if not provided
    if (!slug) {
      slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(Math.random() * 10000);
    }
    const productExists = await Product.findOne({ slug });
    if (productExists) {
      res.status(400);
      throw new Error('Product with this slug already exists. Please choose another.');
    }

    // Handle category from admin panel
    let categoryId;
    if (!category || category === '') {
      // Find or create a default Category
      let defaultCat = await Category.findOne({ name: 'General' });
      if (!defaultCat) {
        defaultCat = await Category.create({ name: 'General', slug: 'general' });
      }
      categoryId = defaultCat._id;
    } else if (category.match(/^[0-9a-fA-F]{24}$/)) {
      // It's a valid ObjectId
      categoryId = category;
    } else {
      // It's a String Category Name (e.g. "Hostel Essentials")
      // Lookup case-insensitive
      let existingCat = await Category.findOne({ name: { $regex: new RegExp(`^${category}$`, 'i') } });
      if (!existingCat) {
        const slug = category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        existingCat = await Category.create({ name: category, slug });
      }
      categoryId = existingCat._id;
    }

    const product = new Product({
      name,
      slug,
      description,
      price,
      category: categoryId,
      subcategory,
      brand,
      images,
      stock,
      university: req.user.university,
      createdBy: req.user._id, // Set automatically via JWT protect payload
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    next(error);
  }
};

import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

/**
 * @desc    Get all products with Filtering, Search & Pagination
 * @route   GET /api/products
 * @access  Public
 */
const getProducts = async (req, res, next) => {
  try {
    // 1. Pagination Parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;

    // 2. Build Query Object dynamically
    let queryObj = {};

    // 3. Admin Authorization Check for seeing everything
    let isAdmin = false;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('role');
        if (user && user.role === 'admin') {
          isAdmin = true;
        }
      } catch (error) {
        // Just ignore, default to non-admin public mode
      }
    }

    if (!isAdmin) {
      queryObj.approvalStatus = 'approved';
    }

    // Search by name/keyword using Regex
    if (req.query.keyword) {
      queryObj.name = {
        $regex: req.query.keyword,
        $options: 'i', // Case-insensitive
      };
    }

    // Exact Match Filters
    if (req.query.category) queryObj.category = req.query.category;
    if (req.query.brand) queryObj.brand = req.query.brand;
    if (req.query.university) {
      queryObj.$or = [
        { university: req.query.university },
        { university: null },
        { university: { $exists: false } }
      ];
    }

    // Price Range Filter
    if (req.query.minPrice || req.query.maxPrice) {
      queryObj.price = {};
      if (req.query.minPrice) queryObj.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) queryObj.price.$lte = Number(req.query.maxPrice);
    }

    // Execute the Query
    const totalCount = await Product.countDocuments(queryObj);
    const products = await Product.find(queryObj)
      .populate('category', 'name slug')
      .populate('createdBy', 'name role addresses sellerState')
      .skip(startIndex)
      .limit(limit);

    res.json({
      products,
      page,
      pages: Math.ceil(totalCount / limit),
      totalCount,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single product by ID or Slug
 * @route   GET /api/products/:idOrSlug
 * @access  Public
 */
const getProductById = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    
    // Check if req param is a valid Mongoose ObjectId format
    const isObjectId = idOrSlug.match(/^[0-9a-fA-F]{24}$/);
    
    let product;
    if (isObjectId) {
      product = await Product.findById(idOrSlug)
        .populate('category', 'name')
        .populate('createdBy', 'name businessName');
    } else {
      product = await Product.findOne({ slug: idOrSlug })
        .populate('category', 'name')
        .populate('createdBy', 'name businessName');
    }

    // 3. Admin Authorization Check for bypassing approval status
    let isAdmin = false;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('role');
        if (user && user.role === 'admin') {
          isAdmin = true;
        }
      } catch (error) {
        // Just ignore
      }
    }

    if (product) {
      if (product.approvalStatus !== 'approved' && !isAdmin) {
        res.status(403);
        throw new Error('Product is not yet approved or available for public viewing.');
      }
      res.json(product);
    } else {
      res.status(404);
      throw new Error('Product not found.');
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a product
 * @route   PUT /api/products/:id
 * @access  Private (Admin/Vendor ONLY)
 */
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      // Security Check: Only Super Admin or the Vendor who created it can update it
      const isAdmin = req.user.role === 'admin';
      const isOwner = product.createdBy.toString() === req.user._id.toString();

      if (!isAdmin && !isOwner) {
        res.status(403);
        throw new Error('Forbidden. You do not have permission to modify this product.');
      }

      const updatedProduct = await Product.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true } // Return new doc & run schema validations
      );

      res.json(updatedProduct);
    } else {
      res.status(404);
      throw new Error('Product not found.');
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Private (Admin/Vendor ONLY)
 */
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      // Security Check: Admins or original vendor
      const isAdmin = req.user.role === 'admin';
      const isOwner = product.createdBy.toString() === req.user._id.toString();

      if (!isAdmin && !isOwner) {
        res.status(403);
        throw new Error('Forbidden. You do not have permission to delete this product.');
      }

      await Product.findByIdAndDelete(req.params.id);
      res.json({ message: 'Product successfully removed.' });
    } else {
      res.status(404);
      throw new Error('Product not found.');
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all products for logged in vendor
 * @route   GET /api/products/vendor/my-products
 * @access  Private (Vendor/Admin)
 */
const getVendorProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ createdBy: req.user._id })
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    next(error);
  }
};

export { createProduct, getProducts, getProductById, updateProduct, deleteProduct, getVendorProducts };
