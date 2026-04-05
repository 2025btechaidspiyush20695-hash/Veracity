import Subscriber from '../models/subscriberModel.js';
import sendEmail from '../utils/sendEmail.js';

/**
 * @desc    Subscribe to newsletter
 * @route   POST /api/newsletter/subscribe
 * @access  Public
 */
const subscribe = async (req, res, next) => {
  try {
    const { email } = req.body;

    const exists = await Subscriber.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'You are already subscribed!' });
    }

    await Subscriber.create({ email });

    // Send welcome email
    const html = `
      <div style="max-width:520px;margin:0 auto;font-family:'Segoe UI',Arial,sans-serif;background:#111;border:1px solid #222;border-radius:16px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#ff6b35,#f7455d);padding:32px;text-align:center;">
          <h1 style="margin:0;color:#fff;font-size:28px;font-weight:900;">Veracity</h1>
          <p style="margin:8px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">Newsletter</p>
        </div>
        <div style="padding:32px;">
          <p style="color:#ccc;font-size:15px;line-height:1.6;">Welcome to the Veracity newsletter! 🎉</p>
          <p style="color:#aaa;font-size:14px;line-height:1.6;">You'll now receive updates on the latest student deals, new collections, and exclusive campus offers directly to your inbox.</p>
          <div style="text-align:center;margin:28px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" style="display:inline-block;background:linear-gradient(135deg,#ff6b35,#f7455d);color:#fff;text-decoration:none;padding:14px 36px;border-radius:12px;font-weight:800;font-size:16px;">Start Shopping</a>
          </div>
        </div>
        <div style="background:#0a0a0a;padding:16px;text-align:center;border-top:1px solid #222;">
          <p style="margin:0;color:#555;font-size:11px;">© 2026 Veracity. All rights reserved.</p>
        </div>
      </div>
    `;

    await sendEmail({
      to: email,
      subject: '🎉 Welcome to Veracity Newsletter!',
      html,
    });

    res.status(201).json({ message: 'Subscribed successfully! Check your inbox.' });
  } catch (error) {
    next(error);
  }
};

export { subscribe };
