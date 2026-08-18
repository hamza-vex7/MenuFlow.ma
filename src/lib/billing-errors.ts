export class PlanLimitError extends Error {
  code = "PLAN_LIMIT" as const;
  constructor(message: string) {
    super(message);
    this.name = "PlanLimitError";
  }
}

export class FeatureLockedError extends Error {
  code = "FEATURE_LOCKED" as const;
  requiredPlan?: string;
  constructor(message: string, requiredPlan?: string) {
    super(message);
    this.name = "FeatureLockedError";
    this.requiredPlan = requiredPlan;
  }
}

export class BillingError extends Error {
  code: string;
  status: number;
  constructor(message: string, code = "BILLING", status = 400) {
    super(message);
    this.name = "BillingError";
    this.code = code;
    this.status = status;
  }
}
