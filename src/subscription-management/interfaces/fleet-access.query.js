import { useSubscriptionStore } from '../application/subscription.store.js';

// Published language of Subscription Management; consumers do not read its entities.
export function queryFleetCoverage() {
  const subscriptions = useSubscriptionStore();
  if (subscriptions.error) return { coverage: 'unavailable' };
  return { coverage: subscriptions.isActive('fleet') ? 'covered' : 'not_covered' };
}

export async function refreshFleetCoverage() {
  await useSubscriptionStore().fetchSubscriptions();
}
