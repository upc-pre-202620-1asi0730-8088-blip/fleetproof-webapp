import { BaseApi } from '../../shared/infrastructure/base-api.js';
export class VehicleCatalogApi extends BaseApi {
  async makes() { return (await this.http.get('/vehicle-catalog/makes')).data; }
  async models(make) { return (await this.http.get('/vehicle-catalog/models', { params: { make } })).data; }
}
