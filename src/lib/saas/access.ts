export const MASTER_EMAIL = 'berrahmaomarfarouk@gmail.com';
export type SubscriptionAccess = { status: string; starts_at: string; ends_at: string | null };
export function subscriptionState(subscription: SubscriptionAccess | null, now = new Date()): 'active' | 'suspended' | 'expired' | 'pending' | 'missing' {
  if (!subscription) return 'missing';
  if (subscription.status === 'suspended') return 'suspended';
  if (new Date(subscription.starts_at) > now) return 'pending';
  if (subscription.ends_at && new Date(subscription.ends_at) <= now) return 'expired';
  return 'active';
}
export function destination(isMaster: boolean, subscription: SubscriptionAccess | null) {
  return isMaster ? '/admin' : subscriptionState(subscription) === 'active' ? '/app' : '/subscription';
}
export function canManage(isMaster: boolean) { return isMaster; }
export function canUseWorkspace(isMaster: boolean, subscription: SubscriptionAccess | null) {
  return !isMaster && subscriptionState(subscription) === 'active';
}
