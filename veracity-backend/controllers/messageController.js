import Message from '../models/messageModel.js';
import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';

/**
 * @desc    Send a message to a seller
 * @route   POST /api/messages
 * @access  Private
 */
const sendMessage = async (req, res, next) => {
  try {
    const { productId, messageText } = req.body;
    const buyerId = req.user._id;

    if (!productId || !messageText) {
      res.status(400);
      throw new Error('Product ID and message text are required');
    }

    // 1. Verify the product exists and has a creator (seller)
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const sellerId = product.createdBy;
    if (!sellerId) {
      res.status(400);
      throw new Error('Seller not found for this product');
    }

    // 2. Verify the buyer has actually ordered this product
    const hasOrdered = await Order.exists({
      user: buyerId,
      'orderItems.product': productId,
      // You could also check if the order status is paid/shipped/delivered if you only want it AFTER payment
    });

    if (!hasOrdered) {
      res.status(403);
      throw new Error('You can only contact the seller after placing an order for this product.');
    }

    // 3. Check if thread already exists
    let message = await Message.findOne({
      sender: buyerId,
      product: productId,
    });

    if (message) {
      // Append to replies instead of creating new document
      message.replies.push({
        senderRole: 'buyer',
        message: messageText,
      });
      message.sellerHasUnread = true; // Alert seller
      const updatedMessage = await message.save();
      return res.status(200).json(updatedMessage);
    }

    // 4. Create the message if it doesn't exist
    const newMessage = new Message({
      sender: buyerId,
      seller: sellerId,
      product: productId,
      message: messageText,
    });

    const createdMessage = await newMessage.save();
    res.status(201).json(createdMessage);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all messages for a seller
 * @route   GET /api/messages/seller
 * @access  Private (Vendor)
 */
const getSellerMessages = async (req, res, next) => {
  try {
    const sellerId = req.user._id;

    // Find all products owned by this seller
    const sellerProducts = await Product.find({ createdBy: sellerId }).select('_id');
    const productIds = sellerProducts.map(p => p._id);

    // Find messages where seller matches OR product belongs to this seller
    const messages = await Message.find({
      $or: [
        { seller: sellerId },
        { product: { $in: productIds } }
      ]
    })
      .populate('sender', 'name email phone')
      .populate('product', 'name images')
      .sort({ updatedAt: -1 });

    res.json(messages);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all messages for a buyer
 * @route   GET /api/messages/buyer
 * @access  Private
 */
const getBuyerMessages = async (req, res, next) => {
  try {
    const buyerId = req.user._id;
    const messages = await Message.find({ sender: buyerId })
      .populate('seller', 'name email phone')
      .populate('product', 'name images')
      .sort({ updatedAt: -1 });
    res.json(messages);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reply to an existing message thread
 * @route   POST /api/messages/:id/reply
 * @access  Private
 */
const replyToMessage = async (req, res, next) => {
  try {
    const messageId = req.params.id;
    const userId = req.user._id.toString();
    const { text } = req.body;

    if (!text || text.trim() === '') {
      res.status(400);
      throw new Error('Reply text cannot be empty');
    }

    const message = await Message.findById(messageId);
    if (!message) {
      res.status(404);
      throw new Error('Message not found');
    }

    let senderRole = '';
    
    if (message.seller.toString() === userId) {
      senderRole = 'seller';
      message.buyerHasUnread = true; // Alert the buyer
      message.sellerHasUnread = false; // Mark as read for this seller automatically
    } else if (message.sender.toString() === userId) {
      senderRole = 'buyer';
      message.sellerHasUnread = true; // Alert the seller
      message.buyerHasUnread = false; // Mark as read for this buyer automatically
    } else {
      res.status(403);
      throw new Error('You do not have permission to reply to this thread.');
    }

    message.replies.push({
      senderRole,
      message: text
    });

    const updatedMessage = await message.save();
    
    // Populate before returning so frontend gets the proper data
    const populatedMessage = await Message.findById(updatedMessage._id)
      .populate('sender', 'name email phone')
      .populate('seller', 'name email phone')
      .populate('product', 'name images');
      
    res.json(populatedMessage);
  } catch(error) {
    next(error);
  }
};

/**
 * @desc    Mark a message as read dynamically for caller
 * @route   PUT /api/messages/:id/read
 * @access  Private
 */
const markMessageRead = async (req, res, next) => {
  try {
    const messageId = req.params.id;
    const userId = req.user._id.toString();

    const message = await Message.findById(messageId);

    if (!message) {
      res.status(404);
      throw new Error('Message not found');
    }

    if (message.seller.toString() === userId) {
      message.sellerHasUnread = false;
    } else if (message.sender.toString() === userId) {
      message.buyerHasUnread = false;
    } else {
      res.status(403);
      throw new Error('Unauthorized');
    }

    const updatedMessage = await message.save();
    res.json(updatedMessage);
  } catch (error) {
    next(error);
  }
};

export { sendMessage, getSellerMessages, getBuyerMessages, replyToMessage, markMessageRead };
