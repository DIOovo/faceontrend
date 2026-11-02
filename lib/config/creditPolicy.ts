/** FaceOnTrend's single pricing rule for account-credit generations. */
export const CREDITS_PER_OUTPUT_SECOND = 10;

export const CREDIT_COST_EXAMPLES = [5, 10, 13, 15, 19] as const;

export function isBillableOutputDuration(durationSeconds: number): boolean {
  return Number.isSafeInteger(durationSeconds) && durationSeconds > 0;
}

export function calculateCreditsRequired(durationSeconds: number): number {
  if (!isBillableOutputDuration(durationSeconds)) {
    throw new RangeError("OUTPUT_DURATION_MUST_BE_A_POSITIVE_INTEGER");
  }
  return durationSeconds * CREDITS_PER_OUTPUT_SECOND;
}
