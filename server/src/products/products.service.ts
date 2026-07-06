import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  create(createProductDto: CreateProductDto) {
    const { compatibleProductIds, characteristics, images, isKit, kitItemIds, categoryId, ...productData } = createProductDto;
    
    return this.prisma.product.create({
      data: {
        ...productData,
        isKit,
        category: { connect: { id: categoryId } },
        compatibleProducts: compatibleProductIds && compatibleProductIds.length > 0
          ? { connect: compatibleProductIds.map(id => ({ id })) } 
          : undefined,
        kitItems: kitItemIds && kitItemIds.length > 0
          ? { connect: kitItemIds.map(id => ({ id })) }
          : undefined,
        characteristics: characteristics && characteristics.length > 0
          ? { create: characteristics }
          : undefined,
        images: images && images.length > 0
          ? { create: images.map(url => ({ url })) }
          : undefined,
      },
      include: { 
        compatibleProducts: true,
        characteristics: true,
        images: true,
        kitItems: true
      }
    });
  }

  async findAll(params: {
    search?: string;
    page?: number;
    limit?: number;
    categoryId?: number;
    minPrice?: number;
    maxPrice?: number;
    characteristics?: Record<string, string[]>;
    isKit?: boolean;
  }) {
    const { 
      search, 
      page = 1, 
      limit = 20, 
      categoryId, 
      minPrice, 
      maxPrice, 
      characteristics,
      isKit
    } = params;
    
    const skip = (page - 1) * limit;

    const whereCondition: any = { isDeleted: false };

    if (isKit !== undefined) {
      whereCondition.isKit = isKit;
    }

    if (categoryId) {
      whereCondition.categoryId = categoryId;
    }

    if (search) {
      whereCondition.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      whereCondition.price = {};
      if (minPrice !== undefined) whereCondition.price.gte = minPrice;
      if (maxPrice !== undefined) whereCondition.price.lte = maxPrice;
    }

    // Characteristics filtering
    // It requires the product to have all specified characteristics with any of the selected values
    if (characteristics && Object.keys(characteristics).length > 0) {
      whereCondition.AND = Object.keys(characteristics).map(charName => ({
        characteristics: {
          some: {
            name: charName,
            value: { in: characteristics[charName] },
          },
        },
      }));
    }

    const total = await this.prisma.product.count({
      where: whereCondition
    });
    
    const products = await this.prisma.product.findMany({
      skip,
      take: limit,
      where: whereCondition,
      include: { 
        category: true,
        compatibleProducts: true,
        characteristics: true,
        images: true,
        kitItems: true
      },
      orderBy: {
        orderItems: {
          _count: 'desc'
        }
      }
    });

    return {
      products,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  findOne(id: number) {
    return this.prisma.product.findUnique({
      where: { id },
      include: { 
        category: true,
        compatibleProducts: true,
        characteristics: true,
        images: true,
        kitItems: true,
        reviews: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' }
        }
      },
    });
  }

  update(id: number, updateProductDto: UpdateProductDto) {
    const { compatibleProductIds, characteristics, images, isKit, kitItemIds, categoryId, ...data } = updateProductDto;
    
    return this.prisma.product.update({
      where: { id },
      data: {
        ...data,
        isKit,
        category: categoryId ? { connect: { id: categoryId } } : undefined,
         // For simplistic update: delete all and recreate (or handle smarter merge)
         // Here we will just create new ones if provided, logic might need refinement for full edit
         // But usually for arrays, replacing is a valid strategy.
         // However, Prisma update for relations is tricky. 
         // Let's assume we just ADD new ones or if we want to replace completely:
         // For now, let's just allow adding implicitly via update if passed, 
         // but strictly replacing requires 'deleteMany' then 'create'.
         
         // A safe simple approach for MVP:
         images: images ? {
            deleteMany: {},
            create: images.map(url => ({ url }))
         } : undefined,
         
         characteristics: characteristics ? {
            deleteMany: {},
            create: characteristics
         } : undefined,

         compatibleProducts: compatibleProductIds ? {
            set: compatibleProductIds.map(id => ({ id }))
         } : undefined,

         kitItems: kitItemIds ? {
            set: kitItemIds.map(id => ({ id }))
         } : undefined
      },
      include: {
        images: true,
        characteristics: true,
        compatibleProducts: true,
        kitItems: true
      }
    });
  }

  remove(id: number) {
    return this.prisma.product.update({
      where: { id },
      data: { isDeleted: true }
    });
  }
}
