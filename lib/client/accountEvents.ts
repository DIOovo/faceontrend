export const ACCOUNT_STATE_EVENT = "ai-video:account-state";

export type AccountStateChange =
  | { type: "SIGNED_IN"; source?: string }
  | { type: "SIGNED_OUT"; source?: string }
  | { type: "CREDITS_CHANGED"; source?: string };

export function notifyAccountState(change: AccountStateChange): void {
  window.dispatchEvent(new CustomEvent<AccountStateChange>(ACCOUNT_STATE_EVENT, { detail: change }));
}
