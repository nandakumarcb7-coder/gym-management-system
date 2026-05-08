export const PLAN_CONFIG: Record<string, { price: number; durationDays: number }> = {
  'Monthly': { price: 1000, durationDays: 30 },
  'Quarterly': { price: 2500, durationDays: 90 },
  'Half Yearly': { price: 4500, durationDays: 180 },
  'Yearly': { price: 8000, durationDays: 365 },
};

export const OVERDUE_THRESHOLD_DAYS = 3;
