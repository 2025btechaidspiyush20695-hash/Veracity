import Wishlist from '../models/wishlistModel.js';

/**
 * Toggles a product in/out of the user's wishlist intelligently
 */
export const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    let wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, products: [productId] });
      return res.status(201).json(wishlist);
    }

    const isAdded = wishlist.products.includes(productId);
    if (isAdded) {
      wishlist.products.pull(productId); // Remove if naturally present
    } else {
      wishlist.products.push(productId); // Add otherwise
    }

    await wishlist.save();
    res.json(wishlist);
  } catch (error) {
    next(error);
  }
};

export const getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products', 'name price images rating');
    if (!wishlist) {
      wishlist = { products: [] };
    }
    res.json(wishlist);
  } catch (error) {
    next(error);
  }
};
