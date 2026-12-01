import { BaseApi } from '../../shared/infrastructure/base-api.js';
import { readChecks } from '../domain/model/check-history.js';
export class MonitoringHistoryApi extends BaseApi {
  async checks(id) { return readChecks((await this.http.get('/monitorings/' + encodeURIComponent(id) + '/checks')).data); }
}
