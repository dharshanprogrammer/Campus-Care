import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ENV } from '../config/env.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const SEVEN_DAYS_MS = 7 * ONE_DAY_MS;
const THIRTY_DAYS_MS = 30 * ONE_DAY_MS;

const isRequestHttps = (req) => {
  if (req.secure) return true;
  const forwardedProto = req.headers['x-forwarded-proto'];
  if (typeof forwardedProto === 'string' && forwardedProto.split(',')[0].trim() === 'https') {
    return true;
  }
  return ENV.NODE_ENV === 'production' && ENV.ALLOWED_ORIGINS.some((o) => o.startsWith('https://'));
};

const getBaseCookieOptions = (req) => {
  const secure = isRequestHttps(req);
  let sameSite = ENV.COOKIE_SAME_SITE;

  if (!['strict', 'lax', 'none'].includes(sameSite)) {
    // Use SameSite=None over HTTPS so cross-origin frontends (e.g. Vercel -> Render) receive cookies,
    // and SameSite=Lax on plain HTTP local/Docker setups where browsers reject SameSite=None without Secure.
    sameSite = secure ? 'none' : 'lax';
  }

  return {
    httpOnly: true,
    secure: sameSite === 'none' ? true : secure,
    sameSite,
    path: '/',
  };
};

const generateAccessToken = (user, rememberMe = false) => {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    ENV.JWT_SECRET,
    { expiresIn: rememberMe ? '7d' : ENV.JWT_EXPIRES_IN }
  );
};

const generateRefreshToken = (user, rememberMe = false) => {
  return jwt.sign(
    { id: user._id, rememberMe: Boolean(rememberMe), type: 'refresh' },
    ENV.REFRESH_TOKEN_SECRET,
    { expiresIn: rememberMe ? '30d' : ENV.REFRESH_TOKEN_EXPIRES_IN }
  );
};

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  rollNumber: user.rollNumber,
  role: user.role,
  department: user.department,
  year: user.year,
});

const sendTokenResponse = (user, statusCode, res, req, { rememberMe = false } = {}) => {
  const accessToken = generateAccessToken(user, rememberMe);
  const refreshToken = generateRefreshToken(user, rememberMe);
  const baseCookieOptions = getBaseCookieOptions(req);

  const accessCookieOptions = {
    ...baseCookieOptions,
    ...(rememberMe ? { maxAge: SEVEN_DAYS_MS } : { maxAge: ONE_DAY_MS }),
  };

  const refreshCookieOptions = {
    ...baseCookieOptions,
    ...(rememberMe ? { maxAge: THIRTY_DAYS_MS } : { maxAge: SEVEN_DAYS_MS }),
  };

  res
    .status(statusCode)
    .cookie('accessToken', accessToken, accessCookieOptions)
    .cookie('refreshToken', refreshToken, refreshCookieOptions)
    .json({
      success: true,
      token: accessToken,
      refreshToken,
      rememberMe: Boolean(rememberMe),
      data: formatUser(user),
    });
};

export const register = async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const rollNumber = req.body.rollNumber ? String(req.body.rollNumber).trim().toUpperCase() : undefined;
    const year = req.body.year ? String(req.body.year).trim() : undefined;
    const { password } = req.body;

    const existingUser = await User.findOne({ email }).select('_id').lean();
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'An account with this email address already exists.',
      });
    }

    if (rollNumber) {
      const existingRoll = await User.findOne({ rollNumber }).select('_id').lean();
      if (existingRoll) {
        return res.status(400).json({
          success: false,
          error: 'An account with this roll number already exists.',
        });
      }
    }

    const salt = await bcrypt.genSalt(ENV.BCRYPT_ROUNDS);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email,
      rollNumber,
      passwordHash,
      role: 'student', // Public registration is strictly student only
      year,
      isActive: true,
    });

    sendTokenResponse(newUser, 201, res, req, { rememberMe: false });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const rawIdentifier = req.body.identifier;
    const { password, rememberMe = false } = req.body;

    const identifier = typeof rawIdentifier === 'string' ? rawIdentifier.trim() : '';

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both email/roll number and password.',
      });
    }

    const query = identifier.includes('@')
      ? { email: identifier.toLowerCase() }
      : { rollNumber: identifier.toUpperCase() };

    const user = await User.findOne(query);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials. Please verify your email or roll number.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Your account has been deactivated. Please contact campus admin.',
      });
    }

    if (user.isLocked()) {
      const minutesRemaining = Math.max(1, Math.ceil((user.lockUntil - Date.now()) / (60 * 1000)));
      return res.status(423).json({
        success: false,
        error: `Account is locked due to too many failed attempts. Try again in ${minutesRemaining} minute(s).`,
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      const attemptState = await user.incrementLoginAttempts();
      const attemptsLeft = Math.max(0, 5 - attemptState.failedLoginAttempts);

      if (attemptState.isLocked || attemptsLeft <= 0) {
        return res.status(423).json({
          success: false,
          error: 'Account locked for 15 minutes due to 5 consecutive failed login attempts.',
        });
      }

      return res.status(401).json({
        success: false,
        error: `Invalid password. ${attemptsLeft} attempt(s) remaining before account lockout.`,
      });
    }

    await user.resetLoginAttempts();

    sendTokenResponse(user, 200, res, req, { rememberMe: Boolean(rememberMe) });
  } catch (error) {
    next(error);
  }
};

export const refreshSession = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'No refresh token provided.',
      });
    }

    const decoded = jwt.verify(token, ENV.REFRESH_TOKEN_SECRET);
    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        error: 'Invalid refresh token.',
      });
    }

    const user = await User.findById(decoded.id).select('-passwordHash').lean();
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Session invalid or account deactivated.',
      });
    }

    sendTokenResponse(user, 200, res, req, { rememberMe: Boolean(decoded.rememberMe) });
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'Session expired. Please sign in again.',
    });
  }
};

export const logout = (req, res) => {
  const baseCookieOptions = getBaseCookieOptions(req);

  res.clearCookie('accessToken', baseCookieOptions);
  res.clearCookie('refreshToken', baseCookieOptions);

  res.status(200).json({
    success: true,
    data: {},
    message: 'Logged out successfully',
  });
};

export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user,
  });
};
