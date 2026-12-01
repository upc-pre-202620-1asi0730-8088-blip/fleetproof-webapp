import test from 'node:test';
import assert from 'node:assert/strict';
import { SubscriptionEntitlementsAdapter } from '../src/fleet-management/infrastructure/subscription-entitlements.adapter.js';

test('the ACL translates only explicit subscription coverage into a fleet permission', () => {
  assert.equal(new SubscriptionEntitlementsAdapter(() => ({coverage:'covered'})).canManageFleet(),true);
  for (const response of [{coverage:'not_covered'},{coverage:'unavailable'},{coverage:'COVERED'}, {status:'active',paymentStatus:'completed'}, {}, null])
    assert.equal(new SubscriptionEntitlementsAdapter(() => response).canManageFleet(),false);
});
test('the ACL re-reads coverage so cancellation is effective without recreating the adapter', () => {
  let coverage='covered';const adapter=new SubscriptionEntitlementsAdapter(()=>({coverage}));
  assert.equal(adapter.canManageFleet(),true);coverage='not_covered';assert.equal(adapter.canManageFleet(),false);
});
test('refresh delegates to the published query before checking the permission', async () => {
  let coverage='not_covered'; const adapter=new SubscriptionEntitlementsAdapter(()=>({coverage}), async()=>{coverage='covered';});
  assert.equal(await adapter.refresh(),true);
});
