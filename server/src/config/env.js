import dotenv from 'dotenv';
dotenv.config();

const parseOrigins = (value) =>
  String(value || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const parseTrustProxy = (value) => {
  if (value === undefined || value === null || value === '') return 1;
  if (value === 'true') return true;
  if (value === 'false') return false;
  const num = Number(value);
  return Number.isNaN(num) ? value : num;
};

export const ENV = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  ALLOWED_ORIGINS: parseOrigins(process.env.CORS_ORIGINS || process.env.CLIENT_URL || 'http://localhost:5173'),
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campuscare',
  JWT_SECRET: process.env.JWT_SECRET || 'campuscare_super_secure_jwt_secret_key_2026_dev_only',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET || 'campuscare_super_secure_refresh_token_secret_key_2026',
  REFRESH_TOKEN_EXPIRES_IN: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
  BCRYPT_ROUNDS: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
  COOKIE_SAME_SITE: (process.env.COOKIE_SAME_SITE || 'auto').toLowerCase(),
  TRUST_PROXY: parseTrustProxy(process.env.TRUST_PROXY),
  AUTO_SEED: process.env.AUTO_SEED === 'true',
  ML_SERVICE_URL: (process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, ''),
  CONFIDENCE_THRESHOLD: parseFloat(process.env.CONFIDENCE_THRESHOLD || '0.60'),
};
