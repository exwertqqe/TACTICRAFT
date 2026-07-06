import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.order.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findAllForUser(userId: number) {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async create(userId: number, items: { productId: number; quantity: number, selectedSize?: string }[], orderData: any = {}) {
    // 1. Fetch products to get current prices
    const productIds = items.map((item) => item.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    // 2. Calculate total and prepare order items
    let total = 0;
    const orderItemsData = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        throw new Error(`Product with ID ${item.productId} not found`);
      }
      
      let priceToUse = Number(product.price);
      
      // Wholesale logic per item (matching same product & size)
      if (item.quantity >= 50) {
        priceToUse = priceToUse * 0.93; // 7% знижка
      } else if (item.quantity >= 20) {
        priceToUse = priceToUse * 0.95; // 5% знижка
      } else if (item.quantity >= 10) {
        priceToUse = priceToUse * 0.97; // 3% знижка
      }

      const itemTotal = priceToUse * item.quantity;
      total += itemTotal;

      return {
        productId: item.productId,
        quantity: item.quantity,
        price: priceToUse,
        size: item.selectedSize || undefined,
      };
    });

    // 3. Create Order
    return this.prisma.order.create({
      data: {
        userId,
        total,
        status: 'PENDING',
        items: {
          create: orderItemsData,
        },
        // Save additional fields
        firstName: orderData.firstName || '',
        lastName: orderData.lastName || '',
        phone: orderData.phone || '',
        email: orderData.email || '',
        deliveryMethod: orderData.deliveryMethod || 'nova_poshta_dept',
        city: orderData.city || '',
        warehouse: orderData.warehouse || '',
        paymentMethod: orderData.paymentMethod || 'cod',
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async updateStatus(id: number, status: any) {
    return this.prisma.order.update({
      where: { id },
      data: { status },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }
}

