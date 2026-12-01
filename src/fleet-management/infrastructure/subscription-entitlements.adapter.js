// Fleet Management translates the published subscription language into its own permission.
export class SubscriptionEntitlementsAdapter {
  #query;
  #refresh;
  constructor(query, refresh = async () => {}) { this.#query = query; this.#refresh = refresh; }
  async refresh() { await this.#refresh(); return this.canManageFleet(); }
  canManageFleet() {
    const coverage = this.#query();
    return coverage?.coverage === 'covered';
  }
}
