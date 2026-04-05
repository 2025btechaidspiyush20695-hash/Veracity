import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address'],
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ['customer', 'vendor', 'admin'],
      default: 'customer',
    },
    university: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'University',
      required: false, // Set false to not break existing users without university immediately, can be handled in controller
    },
    phone: {
      type: String,
    },
    addresses: [
      {
        street: String,
        city: String,
        postalCode: String,
        country: String,
        isDefault: { type: Boolean, default: false }
      }
    ],
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    points: {
      type: Number,
      default: 0,
    },
    companyName: {
      type: String,
      trim: true,
    },
    businessType: {
      type: String,
      trim: true,
    },
    sellerState: {
      type: String,
      trim: true,
    },
    paymentPin: {
      type: String, // Hashed 4-6 digit PIN for secure payment operations
      default: null,
    },
    totalEarnings: {
      type: Number,
      default: 0,
    },
    totalWithdrawn: {
      type: Number,
      default: 0,
    },
    availableBalance: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true, // Automatically creates and manages 'createdAt' and 'updatedAt'
  }
);

// Method to verify submitted password against the hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Pre-save hook: Hash the password before saving a new user or modified password
userSchema.pre('save', async function (next) {
  // Only hash if the password field is new or modified
  if (!this.isModified('password')) {
    next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);
export default User;
