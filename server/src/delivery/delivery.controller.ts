import { Controller, Post, Body } from '@nestjs/common';
import { DeliveryService } from './delivery.service';

@Controller('delivery')
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Post('np/cities')
  async getCities(@Body('search') search: string) {
    return this.deliveryService.getCities(search);
  }

  @Post('np/warehouses')
  async getWarehouses(@Body('cityRef') cityRef: string, @Body('search') search?: string) {
    return this.deliveryService.getWarehouses(cityRef, search);
  }
}
