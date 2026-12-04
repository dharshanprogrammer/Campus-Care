import axios from 'axios';

const rawBaseUrl =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

const trimmedBaseUrl = rawBaseUrl.replace(/\/+$/, '');
export const API_BASE_URL =
  trimmedBaseUrl.endsWith('/api') || trimmedBaseUrl === '/api'
    ? trimmedBaseUrl
    : `${trimmedBaseUrl}/api`;

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'campuscare_access_token',
  REFRESH_TOKEN: 'campuscare_refresh_token',
  USER_CACHE: 'campuscare_user_cache',
  REMEMBER_ME: 'campuscare_remember_me',
};

const getStorage = (persistent) => (persistent ? window.localStorage : window.sessionStorage);

const readFromEitherStorage = (key) => {
  try {
    return window.sessionStorage.getItem(key) || window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const authStorage = {
  getAccessToken() {
    return readFromEitherStorage(STORAGE_KEYS.ACCESS_TOKEN);
  },

  getRefreshToken() {
    return readFromEitherStorage(STORAGE_KEYS.REFRESH_TOKEN);
  },

  isRemembered() {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.REMEMBER_ME) === 'true';
    } catch {
      return false;
    }
  },

  hasSession() {
    return Boolean(this.getAccessToken() || this.getRefreshToken() || this.getCachedUser());
  },

  getCachedUser() {
    try {
      const raw = readFromEitherStorage(STORAGE_KEYS.USER_CACHE);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  setSession({ token, refreshToken, user, rememberMe }) {
    const persistent = rememberMe !== undefined ? Boolean(rememberMe) : this.isRemembered();
    this.clearSession();
    try {
      const target = getStorage(persistent);
      if (token) target.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
      if (refreshToken) target.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      if (user) target.setItem(STORAGE_KEYS.USER_CACHE, JSON.stringify(user));
      if (persistent) {
        window.localStorage.setItem(STORAGE_KEYS.REMEMBER_ME, 'true');
      }
    } catch {
      // Ignore storage quota / privacy mode errors; httpOnly cookies still operate
    }
  },

  updateCachedUser(user) {
    try {
      const persistent = this.isRemembered();
      const target = getStorage(persistent);
      if (user) {
        target.setItem(STORAGE_KEYS.USER_CACHE, JSON.stringify(user));
      }
    } catch {
      // Ignore
    }
  },

  clearSession() {
    try {
      Object.values(STORAGE_KEYS).forEach((key) => {
        window.sessionStorage.removeItem(key);
        window.localStorage.removeItem(key);
      });
    } catch {
      // Ignore
    }
  },
};

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 25000, // Accommodates cloud free-tier cold starts cleanly
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Bearer token fallback alongside httpOnly cookies (resilient across cross-origin domains)
api.interceptors.request.use((config) => {
  const token = authStorage.getAccessToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

const refreshAccessToken = async () => {
  if (!refreshPromise) {
    const storedRefreshToken = authStorage.getRefreshToken();
    refreshPromise = axios
      .post(
        `${API_BASE_URL}/auth/refresh`,
        storedRefreshToken ? { refreshToken: storedRefreshToken } : {},
        {
          withCredentials: true,
          timeout: 20000,
          headers: { 'Content-Type': 'application/json' },
        }
      )
      .then((res) => {
        const payload = res.data;
        if (payload?.success && payload?.data) {
          authStorage.setSession({
            token: payload.token,
            refreshToken: payload.refreshToken,
            user: payload.data,
            rememberMe: payload.rememberMe,
          });
          return payload.token;
        }
        throw new Error('Failed to refresh session');
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

const AUTH_SKIP_REFRESH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

// Response interceptor: automatic token refresh on 401 + consistent error extraction
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || '';

    const shouldAttemptRefresh =
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !AUTH_SKIP_REFRESH_PATHS.some((path) => url.includes(path)) &&
      authStorage.hasSession();

    if (shouldAttemptRefresh) {
      originalRequest._retry = true;
      try {
        const newToken = await refreshAccessToken();
        if (newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return api(originalRequest);
      } catch {
        authStorage.clearSession();
        window.dispatchEvent(new CustomEvent('campuscare:auth-expired'));
      }
    }

    if (error.code === 'ECONNABORTED') {
      return Promise.reject(
        new Error('Gateway request timed out while waking up. Please retry in a few seconds.')
      );
    }

    if (!error.response) {
      return Promise.reject(
        new Error('Unable to reach the gateway server. Check your connection or wait for the server to wake up.')
      );
    }

    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

let healthCheckPromise = null;
let lastHealthResult = null;
let lastHealthCheckedAt = 0;

/**
 * Pings /api/health to pre-warm sleeping cloud backends and report live gateway status.
 */
export const warmGateway = async ({ force = false } = {}) => {
  const now = Date.now();
  if (!force && lastHealthResult && now - lastHealthCheckedAt < 30000) {
    return lastHealthResult;
  }

  if (!healthCheckPromise || force) {
    healthCheckPromise = axios
      .get(`${API_BASE_URL}/health`, {
        timeout: 25000,
        withCredentials: true,
      })
      .then((res) => {
        lastHealthResult = {
          online: Boolean(res.data?.success),
          database: res.data?.database || 'unknown',
          data: res.data,
        };
        lastHealthCheckedAt = Date.now();
        return lastHealthResult;
      })
      .catch(() => {
        lastHealthResult = { online: false, database: 'unreachable' };
        lastHealthCheckedAt = Date.now();
        return lastHealthResult;
      })
      .finally(() => {
        healthCheckPromise = null;
      });
  }

  return healthCheckPromise;
};
