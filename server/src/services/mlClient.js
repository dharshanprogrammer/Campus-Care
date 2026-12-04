import axios from 'axios';
import { ENV } from '../config/env.js';

const client = axios.create({
  baseURL: ENV.ML_SERVICE_URL,
  timeout: 15000, // Allow cloud cold starts on ML service while still failing over safely
  headers: {
    'Content-Type': 'application/json',
  },
});

export const mlClient = {
  /**
   * Calls FastAPI /predict endpoint.
   * If ML service fails or is unreachable, falls back gracefully.
   */
  async predict(text) {
    try {
      const response = await client.post('/predict', { text });
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      console.warn(`[ML Client] Warning: ML service prediction failed (${error.message}). Falling back to safe triage defaults.`);

      // Fallback rule when ML service is offline
      const isCritical = /ragging|harassment|fire|suicide|assault|spark|shock/i.test(text);
      return {
        success: false,
        isFallback: true,
        data: {
          category: isCritical ? 'Safety/Harassment' : 'Infrastructure',
          urgency: isCritical ? 'Critical' : 'Medium',
          department: isCritical
            ? 'Internal Complaints Committee (Safety & Discipline)'
            : 'Estate & Campus Maintenance',
          confidence: 0.45,
          probabilities: {},
          urgency_probabilities: {},
          model: 'fallback-rules',
          latency_ms: 0,
          safety_escalation: isCritical,
        },
      };
    }
  },

  /**
   * Fetches evaluation metrics from ML service.
   */
  async getMetrics() {
    try {
      const response = await client.get('/metrics');
      return response.data;
    } catch (error) {
      console.error(`[ML Client] Failed to fetch metrics: ${error.message}`);
      return null;
    }
  },

  /**
   * Fetches confusion matrix PNG image bytes from ML service.
   */
  async getConfusionMatrix(modelName) {
    const safeName = String(modelName || 'svm').replace(/[^a-zA-Z0-9_-]/g, '');
    const response = await client.get(`/confusion-matrix/${safeName}`, {
      responseType: 'arraybuffer',
    });
    return {
      contentType: response.headers['content-type'] || 'image/png',
      data: response.data,
    };
  },

  /**
   * Checks ML service health.
   */
  async checkHealth() {
    try {
      const response = await client.get('/health');
      return response.data;
    } catch (error) {
      return { status: 'offline', error: error.message };
    }
  },
};
