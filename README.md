<p align="center">
  <img src="https://img.shields.io/badge/Veracity-E--Commerce-FF6B35?style=for-the-badge&logo=shopify&logoColor=white" alt="Veracity" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
</p>

# 🛒 Veracity — Multi-Vendor E-Commerce Platform

**Veracity** is a full-stack, multi-vendor e-commerce platform where multiple sellers can register, list products, and sell to customers — all through a premium, modern shopping experience. It features a **React 19** storefront, an **Express.js** REST API backend, and a dedicated **Admin Dashboard** for platform management.

---

## ✨ Key Features

### 🛍️ Customer Storefront
- **Product Discovery** — Browse by categories, search, mood-based recommendations, and product comparisons
- **Google OAuth Login** — Seamless one-click authentication alongside traditional email/password
- **Cart & Wishlist** — Full cart management with shareable wishlists
- **Razorpay Payments** — Secure online payment integration
- **Order Tracking** — Real-time order status updates
- **AI Chatbot** — Gemini-powered shopping assistant
- **Reviews & Ratings** — Product review system with star ratings
- **Rewards Program** — Customer loyalty and rewards tracking
- **PWA Support** — Installable as a Progressive Web App

### 🏪 Seller Portal
- **Seller Registration** — Multi-step onboarding for new sellers
- **Seller Dashboard** — Product management, order fulfillment, payout tracking, and buyer messaging
- **Image Uploads** — Cloudinary-powered product image hosting

### 🔧 Admin Dashboard
- **Product & Order Management** — Full CRUD operations for platform oversight
- **User Management** — Manage buyers, sellers, and admins
- **Payout Management** — Seller payout processing and history
- **Analytics** — Platform-wide metrics and reporting

### 🔒 Backend & Security
- **JWT Authentication** — Secure token-based auth with role-based access control
- **Rate Limiting** — API rate limiting to prevent abuse
- **Helmet & Mongo Sanitize** — HTTP header security and NoSQL injection prevention
- **Email Service** — Nodemailer-powered transactional emails (OTP, password reset)
- **Redis Caching** — Performance optimization with Redis

---

## 🏗️ Project Structure

```
Veracity/
├── Veracity/                # 🌐 React 19 Customer Storefront (Vite)
│   ├── src/
│   │   ├── Pages/           # 30 page modules (Home, Cart, Product, Seller, etc.)
│   │   ├── components/      # 30+ reusable UI components
│   │   ├── context/         # Global state management (ShopContext)
│   │   ├── data/            # Static data & constants
│   │   └── utils/           # Helper utilities
│   └── public/              # Static assets & PWA files
│
├── veracity-backend/        # ⚙️ Express.js REST API
│   ├── config/              # Database & service configurations
│   ├── controllers/         # Route handler logic
│   ├── middleware/           # Auth, error handling, rate limiting
│   ├── models/              # 13 Mongoose schemas
│   ├── routes/              # 14 API route modules
│   ├── services/            # Business logic services
│   └── utils/               # Server utilities
│
├── veracity-admin/          # 📊 Admin Dashboard (React + Tailwind)
│   ├── src/
│   │   ├── pages/           # Admin pages
│   │   ├── layouts/         # Dashboard layouts
│   │   └── utils/           # Admin utilities
│
└── package.json             # Root workspace (concurrently runs all 3)
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 19, Vite 7, React Router 7, Framer Motion, MUI, Tailwind CSS, Recharts, Swiper |
| **Backend** | Node.js, Express 4, Mongoose, JWT, BullMQ, Winston Logger |
| **Database** | MongoDB Atlas, Redis |
| **Payments** | Razorpay |
| **AI** | Google Gemini API |
| **Auth** | Google OAuth 2.0, JWT, Bcrypt |
| **Media** | Cloudinary |
| **Email** | Nodemailer |
| **DevOps** | Concurrently, Nodemon, ESLint |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ and **npm**
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **Redis** (local or cloud like [Redis Cloud](https://redis.com/))

### 1️⃣ Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/Veracity.git
cd Veracity
```

### 2️⃣ Install all dependencies

> ⚠️ **Important:** `node_modules` are NOT included in the repo. You **must** install dependencies after cloning.

**Option A — One command (recommended):**
```bash
npm run install:all
```

**Option B — Install individually:**
```bash
# Root (installs concurrently for running all servers)
npm install

# Frontend
cd Veracity
npm install

# Backend
cd ../veracity-backend
npm install

# Admin Panel
cd ../veracity-admin
npm install
```

### 3️⃣ Set up environment variables

**Frontend** (`Veracity/.env`):
```env
VITE_GEMINI_API_KEY=your_gemini_key_here
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_here
```

**Backend** (`veracity-backend/.env`):
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://your_connection_string_here
JWT_SECRET=your_jwt_secret_here
REDIS_URL=redis://your_redis_url_here
FRONTEND_URL=http://localhost:5173
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
RAZORPAY_KEY_ID=rzp_test_your_key_here
RAZORPAY_KEY_SECRET=your_razorpay_secret_here
```

> See `.env.example` files in each sub-project for reference.

### 4️⃣ Seed the database (optional)

```bash
cd veracity-backend
npm run seed
```

### 5️⃣ Start the development servers

```bash
# From root directory — starts all 3 servers concurrently
npm start
```

| Service | URL |
|---------|-----|
| Customer Storefront | `http://localhost:5173` |
| Admin Dashboard | `http://localhost:5174` |
| Backend API | `http://localhost:5000` |

---

## 📡 API Endpoints

| Route | Description |
|-------|-------------|
| `/api/auth` | Authentication (register, login, Google OAuth, OTP, password reset) |
| `/api/products` | Product CRUD, search, filtering |
| `/api/cart` | Cart management |
| `/api/orders` | Order creation, tracking, history |
| `/api/reviews` | Product reviews & ratings |
| `/api/wishlist` | Wishlist management |
| `/api/messages` | Buyer-seller messaging |
| `/api/chatbot` | AI chatbot interactions |
| `/api/admin` | Admin operations (protected) |
| `/api/payouts` | Seller payout management |
| `/api/upload` | Image upload to Cloudinary |
| `/api/newsletter` | Newsletter subscriptions |
| `/api/universities` | University data |
| `/api/health` | Server health check |

---

## 📸 Screenshots

> _Coming soon — add screenshots of your app here!_

<!-- 
![Home Page](screenshots/home.png)
![Product Page](screenshots/product.png)
![Seller Dashboard](screenshots/seller-dashboard.png)
-->

---

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is for educational and portfolio purposes.

---

## 👨‍💻 Author

**Piyush** — _Full-Stack Developer_

---

<p align="center">
  Made with ❤️ using React, Node.js & MongoDB
</p>
