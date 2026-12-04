import { planCatalog } from './plan-catalog.js';

export class Subscription {
    #id; #service; #status; #paymentStatus; #plan; #audience; #expiresAt; #vehicleLimit; #unitPrice; #totalAmount;
    constructor({id, service = 'monitoring', status = 'pending', paymentStatus = 'pending', plan = 'monthly', audience = 'business', expiresAt = null, vehicleLimit = 0, unitPrice = 0, totalAmount = 0} = {}) {
        if (!['monitoring', 'fleet'].includes(service)) throw new Error('Invalid service');
        this.#expiresAt = expiresAt; this.#vehicleLimit = vehicleLimit; this.#unitPrice = unitPrice; this.#totalAmount = totalAmount;
        this.#id = id; this.#service = service; this.#status = status; this.#paymentStatus = paymentStatus;
        if (!Object.hasOwn(planCatalog, audience) || !Object.hasOwn(planCatalog[audience], plan)) throw new Error('Invalid plan');
        this.#plan = plan;
        this.#audience = audience;
    }
    get expiresAt() { return this.#expiresAt; }
    get vehicleLimit() { return this.#vehicleLimit; }
    get unitPrice() { return this.#unitPrice; }
    get totalAmount() { return this.#totalAmount; }
    get id() { return this.#id; }
    get service() { return this.#service; }
    get status() { return this.#status; }
    get paymentStatus() { return this.#paymentStatus; }
    get plan() { return this.#plan; }
    get audience() { return this.#audience; }
}
