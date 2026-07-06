import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class DeliveryService {
  private npApiKey = process.env.NOVA_POSHTA_API_KEY;
  private npApiUrl = 'https://api.novaposhta.ua/v2.0/json/';

  async getCities(search: string) {
    const payload = {
      apiKey: this.npApiKey,
      modelName: 'Address',
      calledMethod: 'getCities',
      methodProperties: {
        FindByString: search,
        Limit: '50'
      }
    };

    try {
      const response = await fetch(this.npApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      
      if (data.success) {
        return data.data.map((city: any) => ({
          ref: city.Ref,
          name: city.Description,
          area: city.AreaDescription
        }));
      }
      throw new Error(data.errors?.[0] || 'Unknown NP API error');
    } catch (error) {
       console.error('Nova Poshta getCities error:', error);
       throw new HttpException('Failed to fetch cities from Nova Poshta', HttpStatus.BAD_GATEWAY);
    }
  }

  async getWarehouses(cityRef: string, search?: string) {
    const payload = {
      apiKey: this.npApiKey,
      modelName: 'Address',
      calledMethod: 'getWarehouses',
      methodProperties: {
        CityRef: cityRef,
        FindByString: search || '',
        Limit: '100'
      }
    };

    try {
      const response = await fetch(this.npApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (data.success) {
        return data.data.map((warehouse: any) => ({
          ref: warehouse.Ref,
          name: warehouse.Description,
          maxWeight: warehouse.TotalMaxWeightAllowed
        }));
      }
      throw new Error(data.errors?.[0] || 'Unknown NP API error');
    } catch (error) {
       console.error('Nova Poshta getWarehouses error:', error);
       throw new HttpException('Failed to fetch warehouses from Nova Poshta', HttpStatus.BAD_GATEWAY);
    }
  }
}
