import { ENV } from '../config/env.js';

export const DEPARTMENT_MAPPING = {
  'Hostel': 'Hostel Administration (Warden Office)',
  'Academic': 'Academic Section & Examination Cell',
  'Infrastructure': 'Estate & Campus Maintenance',
  'Mess/Canteen': 'Mess & Food Quality Committee',
  'Transport': 'Transport Department',
  'IT/Network': 'IT Services & Network Support',
  'Administration': 'General Administration Office',
  'Safety/Harassment': 'Internal Complaints Committee (Safety & Discipline)',
};

/**
 * Determines responsible department and triage status based on ML prediction.
 * @param {Object} prediction - { category, urgency, confidence, safety_escalation }
 * @returns {Object} - { department, status, requiresAdminAttention, reason }
 */
export const applyRoutingRules = (prediction) => {
  const { category, urgency, confidence, safety_escalation } = prediction;

  // 1. Resolve target department
  const department = DEPARTMENT_MAPPING[category] || 'General Administration Office';

  // 2. High risk / Safety / Critical escalation
  const isSafetyCritical =
    category === 'Safety/Harassment' ||
    urgency === 'Critical' ||
    Boolean(safety_escalation);

  // 3. Confidence threshold check
  const isLowConfidence = typeof confidence === 'number' && confidence < ENV.CONFIDENCE_THRESHOLD;

  let status = 'assigned';
  let reason = 'Auto-assigned by ML routing engine';

  if (isLowConfidence) {
    status = 'needs_review';
    reason = `Prediction confidence (${(confidence * 100).toFixed(1)}%) is below threshold (${(ENV.CONFIDENCE_THRESHOLD * 100).toFixed(0)}%). Queued for manual triage.`;
  } else if (isSafetyCritical) {
    status = 'assigned';
    reason = 'Safety-critical complaint prioritized and routed immediately.';
  }

  return {
    department,
    status,
    requiresAdminAttention: isSafetyCritical || isLowConfidence,
    reason,
  };
};
