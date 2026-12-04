import { applyRoutingRules, DEPARTMENT_MAPPING } from '../src/services/routingRules.js';

describe('Routing Rules Engine', () => {
  test('should route Hostel complaint to Warden Office', () => {
    const prediction = {
      category: 'Hostel',
      urgency: 'Medium',
      confidence: 0.95,
      safety_escalation: false,
    };

    const result = applyRoutingRules(prediction);
    expect(result.department).toBe('Hostel Administration (Warden Office)');
    expect(result.status).toBe('assigned');
    expect(result.requiresAdminAttention).toBe(false);
  });

  test('should route Academic complaint to Examination Cell', () => {
    const prediction = {
      category: 'Academic',
      urgency: 'Low',
      confidence: 0.88,
    };

    const result = applyRoutingRules(prediction);
    expect(result.department).toBe('Academic Section & Examination Cell');
    expect(result.status).toBe('assigned');
  });

  test('should flag low-confidence predictions as needs_review', () => {
    const lowConfPrediction = {
      category: 'Infrastructure',
      urgency: 'Medium',
      confidence: 0.42, // Below 0.60 threshold
    };

    const result = applyRoutingRules(lowConfPrediction);
    expect(result.status).toBe('needs_review');
    expect(result.requiresAdminAttention).toBe(true);
    expect(result.reason).toContain('below threshold');
  });

  test('should prioritize Safety/Harassment and Critical complaints', () => {
    const safetyCritical = {
      category: 'Safety/Harassment',
      urgency: 'Critical',
      confidence: 0.92,
      safety_escalation: true,
    };

    const result = applyRoutingRules(safetyCritical);
    expect(result.department).toBe('Internal Complaints Committee (Safety & Discipline)');
    expect(result.requiresAdminAttention).toBe(true);
  });
});
