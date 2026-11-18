/** Browser possession can attach only unowned orders; email is never ownership proof. */
export function attachBrowserOrdersSql(relation: string) {
  return `update ${relation} set owner_user_id=$1,updated_at=now() where anonymous_session_hash=$2 and owner_user_id is null`;
}
export function ownsOneTimeOrder(order: {ownerUserId: string | null; sessionHash: string}, userId: string | null, sessionHash: string | null) {
  return order.ownerUserId ? order.ownerUserId === userId : Boolean(sessionHash && order.sessionHash === sessionHash);
}
export function availablePassSql() {
  return "payment_status='paid' and entitlement_status='available' and (entitlement_expires_at is null or entitlement_expires_at>now())";
}
