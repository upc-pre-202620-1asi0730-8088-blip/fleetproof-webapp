import { queryFleetCoverage, refreshFleetCoverage } from '../../subscription-management/interfaces/fleet-access.query.js';
import { SubscriptionEntitlementsAdapter } from './subscription-entitlements.adapter.js';

export const fleetEntitlements = new SubscriptionEntitlementsAdapter(queryFleetCoverage, refreshFleetCoverage);
