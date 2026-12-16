export const ACADEMY_DEFAULTS = {
  passingScore: 80,
  certificateFeeGds: 250,
} as const;

export function isEligibleForCertificate(input: {
  score: number;
  requiredLessonsCompleted: boolean;
  requiredAssessmentsPassed: boolean;
  paymentVerified: boolean;
}) {
  return input.score >= ACADEMY_DEFAULTS.passingScore
    && input.requiredLessonsCompleted
    && input.requiredAssessmentsPassed
    && input.paymentVerified;
}
