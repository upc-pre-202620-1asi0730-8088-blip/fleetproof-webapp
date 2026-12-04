import {BaseApi} from './base-api.js';

export class SimulationQrApi extends BaseApi {
  async generate(purpose) {
    const {data} = await this.http.get('/payments/simulation-qr', {params: {purpose}});
    if (data.provider !== 'QuickChart' || data.payable !== false || !data.imageDataUrl?.startsWith('data:image/png;base64,')) {
      throw new Error('Invalid simulation QR response');
    }
    return data.imageDataUrl;
  }
}
