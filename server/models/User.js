import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    googleId: { type: String, unique: true, sparse: true },
    picture: { type: String },
    password: { type: String }, // only used for email/password signups later
    subscription: {
      plan: { type: String, enum: ['free', 'premium'], default: 'free' },
      billing: { type: String, enum: ['monthly', 'yearly'] },
      startDate: { type: Date },
      endDate: { type: Date },
    },
    resetOtp: { type: String },
    resetOtpExpiry: { type: Date },
    aiUsage: {
      date: { type: String },                       // e.g. "2026-11-01"
      count: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;