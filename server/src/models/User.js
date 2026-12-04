import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, 'Please provide a valid email address'],
    },
    rollNumber: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
    },
    role: {
      type: String,
      enum: ['student', 'staff', 'admin'],
      default: 'student',
    },
    department: {
      type: String,
      trim: true, // For staff: assigned department name e.g. "Hostel Administration (Warden Office)"
    },
    year: {
      type: String,
      trim: true, // For students e.g. "3rd Year B.Tech CSE"
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Password verification method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Check if account is temporarily locked
userSchema.methods.isLocked = function () {
  return !!(this.lockUntil && this.lockUntil > Date.now());
};

// Increment failed attempts atomically and return fresh lockout state
userSchema.methods.incrementLoginAttempts = async function () {
  if (this.lockUntil && this.lockUntil < Date.now()) {
    const updated = await this.constructor.findByIdAndUpdate(
      this._id,
      {
        $set: { failedLoginAttempts: 1 },
        $unset: { lockUntil: 1 },
      },
      { new: true }
    );
    return {
      failedLoginAttempts: updated?.failedLoginAttempts ?? 1,
      lockUntil: null,
      isLocked: false,
    };
  }

  const nextAttempts = (this.failedLoginAttempts || 0) + 1;
  const shouldLock = nextAttempts >= MAX_LOGIN_ATTEMPTS && !this.isLocked();
  const lockUntil = shouldLock ? new Date(Date.now() + LOCK_DURATION_MS) : this.lockUntil;

  const updates = { $inc: { failedLoginAttempts: 1 } };
  if (shouldLock) {
    updates.$set = { lockUntil };
  }

  const updated = await this.constructor.findByIdAndUpdate(this._id, updates, { new: true });
  const attempts = updated?.failedLoginAttempts ?? nextAttempts;
  const effectiveLock = updated?.lockUntil ?? lockUntil;

  return {
    failedLoginAttempts: attempts,
    lockUntil: effectiveLock || null,
    isLocked: Boolean(effectiveLock && new Date(effectiveLock) > Date.now()),
  };
};

// Reset failed attempts and record login timestamp
userSchema.methods.resetLoginAttempts = async function () {
  return this.updateOne({
    $set: { failedLoginAttempts: 0, lastLoginAt: new Date() },
    $unset: { lockUntil: 1 },
  });
};

export const User = mongoose.model('User', userSchema);
