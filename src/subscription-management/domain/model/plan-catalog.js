export const BUSINESS_MINIMUM_VEHICLES = 5;
export const BUSINESS_DISCOUNT_PERCENT = 15;
const personal = { weekly: 9, monthly: 25, annual: 190 };
export const planCatalog = {
  personal,
  business: Object.fromEntries(Object.entries(personal).map(([period, amount]) =>
    [period, Math.round(amount * (100 - BUSINESS_DISCOUNT_PERCENT)) / 100])),
};
export function quotePlan(audience, period, registeredVehicles = 0) {
  if (!Object.hasOwn(planCatalog, audience) || !Object.hasOwn(personal, period)) throw new Error('Invalid plan');
  const quantity = audience === 'business' ? Math.max(BUSINESS_MINIMUM_VEHICLES, registeredVehicles) : 1;
  const unitPrice = planCatalog[audience][period];
  return {unitPrice, quantity, total:Math.round(unitPrice * quantity * 100)/100,
    originalUnitPrice:personal[period],discountPercent:audience==='business'?BUSINESS_DISCOUNT_PERCENT:0,
    eligible:audience!=='business'||registeredVehicles>=BUSINESS_MINIMUM_VEHICLES};
}
