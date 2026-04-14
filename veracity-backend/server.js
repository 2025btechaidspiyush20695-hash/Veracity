import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Route Imports
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import universityRoutes from './routes/universityRoutes.js';
import payoutRoutes from './routes/payoutRoutes.js';
import chatbotRoutes from './routes/chatbotRoutes.js';
import messageRoutes from './routes/messageRoutes.js';

dotenv.config();

if (process.env.MONGO_URI) {
  connectDB();
}

const app = express();

// --- Ultimate Security & Logging Middlewares ---
app.use(helmet({
  crossOriginResourcePolicy: false,
})); // Secure missing HTTP headers natively wrapper, with CORP disabled for static media
app.use(mongoSanitize()); // Prevent lethal NoSQL Malicious Injections explicitly

// Configure CORS for production security
app.use(cors({
  origin: [process.env.FRONTEND_URL || 'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176'], // Allow local admin & deployed frontend
  credentials: true, // Allow JWTs/Cookies
}));

// Global Rate Limiting: Max 5000 requests per 15 minutes by remote IP (increased for dev)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5000, 
  message: 'Too many requests from this specific IP, please try again in 15 minutes.'
});
app.use('/api', limiter); 

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev')); // Raw request analytics log
}

app.use(express.json());

// --- Core Master API Routes ---
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/universities', universityRoutes);
app.use('/api/payouts', payoutRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/messages', messageRoutes);

// --- Serve Static Uploads ---
const __dirname = path.resolve();
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Global Failsafe Error Handlers ---
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Veracity Secured Server running precisely in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
