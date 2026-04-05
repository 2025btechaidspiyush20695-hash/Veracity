import Cart from '../models/cartModel.js';
import Product from '../models/productModel.js';

/**
 * @desc    Get logged in user's cart
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('cartItems.product', 'name price stock images');
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, cartItems: [] });
    }
    res.json(cart);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add item to cart
 * @route   POST /api/cart
 * @access  Private
 */
const addToCart = async (req, res, next) => {
  try {
    const { productId, qty } = req.body;
    
    // Validate Product Stock
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    if (product.stock < qty) {
      res.status(400);
      throw new Error(`Insufficient stock. Only ${product.stock} items left.`);
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, cartItems: [] });
    }

    const itemIndex = cart.cartItems.findIndex(item => item.product.toString() === productId);
    
    // If product exists in cart, simply update qty safely
    if (itemIndex > -1) {
      let newQty = cart.cartItems[itemIndex].qty + qty;
      if (newQty > product.stock) {
        res.status(400);
        throw new Error(`Cannot add more. Limit reached: ${product.stock} items total.`);
      }
      cart.cartItems[itemIndex].qty = newQty;
    } else {
      cart.cartItems.push({ product: productId, qty });
    }

    await cart.save();
    await cart.populate('cartItems.product', 'name price stock images');
    
    res.status(200).json(cart);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update specific cart item quantity
 * @route   PUT /api/cart/:productId
 * @access  Private
 */
const updateCartItemQuantity = async (req, res, next) => {
  try {
    const { qty } = req.body;
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) throw new Error('Cart not found');

    const itemIndex = cart.cartItems.findIndex(item => item.product.toString() === productId);
    if (itemIndex > -1) {
      const product = await Product.findById(productId);
      if (qty > product.stock) {
        res.status(400);
        throw new Error(`Only ${product.stock} items in stock`);
      }
      cart.cartItems[itemIndex].qty = qty;
      await cart.save();
      await cart.populate('cartItems.product', 'name price stock images');
      res.json(cart);
    } else {
      res.status(404);
      throw new Error('Provided item is not in cart');
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove an item from cart
 * @route   DELETE /api/cart/:productId
 * @access  Private
 */
const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) throw new Error('Cart not found');

    cart.cartItems = cart.cartItems.filter(item => item.product.toString() !== productId);
    
    await cart.save();
    await cart.populate('cartItems.product', 'name price stock images');
    res.json(cart);
  } catch (error) {
    next(error);
  }
};

export { getCart, addToCart, updateCartItemQuantity, removeFromCart };
