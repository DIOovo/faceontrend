export function canAccessOneTimeResult(order: { entitlementStatus: string; deliveryMode: string }, sessionOwned: boolean, legacyTokenValid: boolean) {
  return order.entitlementStatus === "consumed" && (sessionOwned || (order.deliveryMode === "email" && legacyTokenValid));
}
