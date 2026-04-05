import Review from '../models/reviewModel.js';
import Product from '../models/productModel.js';

const updateProductStats = async (productId) => {
  const reviews = await Review.find({ product: String(productId) });
  const numReviews = reviews.length;
  const rating = numReviews === 0 ? 0 : reviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;
  await Product.findByIdAndUpdate(productId, { rating, numReviews });
};

export const addReview = async (req, res, next) => {
  try {
    const { productId, rating, comment } = req.body;

    if (!productId || !rating || !comment) {
      res.status(400);
      throw new Error('Please provide all required fields');
    }

    const review = await Review.create({
      user: req.user._id,
      product: String(productId),
      rating: Number(rating),
      comment,
    });

    const populatedReview = await Review.findById(review._id).populate('user', 'name');

    await updateProductStats(productId);

    res.status(201).json(populatedReview);
  } catch (error) {
    if (error.code === 11000) {
      res.status(400);
      next(new Error('You have already reviewed this product.'));
    } else {
      next(error);
    }
  }
};

export const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: String(req.params.productId) }).populate('user', 'name');
    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

export const updateReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const review = await Review.findById(req.params.id);

    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    if (review.user.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('User not authorized to update this review');
    }

    if (rating) review.rating = Number(rating);
    if (comment) review.comment = comment;

    const updatedReview = await review.save();
    const populatedReview = await Review.findById(updatedReview._id).populate('user', 'name');

    await updateProductStats(review.product);

    res.json(populatedReview);
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    if (review.user.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('User not authorized to delete this review');
    }

    const productId = review.product;
    await review.deleteOne();
    await updateProductStats(productId);
    res.json({ message: 'Review removed' });
  } catch (error) {
    next(error);
  }
};
