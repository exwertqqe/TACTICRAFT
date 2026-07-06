import { Controller, Get, Post, Body, UseGuards, Request, Patch, Param, UnauthorizedException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @UseGuards(AuthGuard('jwt'))
  @Get()
  findAll(@Request() req) {
    if (req.user.role !== 'ADMIN') {
        const userId = req.user.userId;
        return this.ordersService.findAllForUser(userId);
    }
    return this.ordersService.findAll();
  }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  create(@Request() req, @Body() body: { 
    items: { productId: number; quantity: number, selectedSize?: string }[],
    firstName?: string,
    lastName?: string,
    phone?: string,
    email?: string,
    deliveryMethod?: string,
    city?: string,
    warehouse?: string,
    paymentMethod?: string
  }) {
    // Pass everything to service
    const { items, ...orderData } = body;
    return this.ordersService.create(req.user.userId, items, orderData);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id/status')
  updateStatus(@Request() req, @Param('id') id: string, @Body('status') status: any) {
    if (req.user.role !== 'ADMIN') {
      throw new UnauthorizedException('Лише адміністратори можуть змінювати статус');
    }
    return this.ordersService.updateStatus(+id, status);
  }
}

