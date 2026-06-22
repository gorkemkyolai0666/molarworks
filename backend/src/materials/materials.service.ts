import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMaterialDto } from './dto/create-material.dto';
import { UpdateMaterialDto } from './dto/update-material.dto';

@Injectable()
export class MaterialsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(laboratoryId: string) {
    return this.prisma.material.findMany({
      where: { laboratoryId },
      include: { _count: { select: { usages: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string, laboratoryId: string) {
    const material = await this.prisma.material.findFirst({
      where: { id, laboratoryId },
      include: {
        usages: {
          include: { order: { select: { orderNumber: true, prostheticType: true } } },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });
    if (!material) throw new NotFoundException('Malzeme bulunamadı');
    return material;
  }

  async create(dto: CreateMaterialDto, laboratoryId: string) {
    return this.prisma.material.create({
      data: {
        name: dto.name,
        category: (dto.category || 'ceramic') as any,
        unit: dto.unit || 'gram',
        currentStock: dto.currentStock || 0,
        minStock: dto.minStock || 0,
        unitPrice: dto.unitPrice || 0,
        supplier: dto.supplier || '',
        lotNumber: dto.lotNumber || '',
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        laboratoryId,
      },
    });
  }

  async update(id: string, dto: UpdateMaterialDto, laboratoryId: string) {
    await this.findOne(id, laboratoryId);
    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.category !== undefined) updateData.category = dto.category;
    if (dto.unit !== undefined) updateData.unit = dto.unit;
    if (dto.currentStock !== undefined) updateData.currentStock = dto.currentStock;
    if (dto.minStock !== undefined) updateData.minStock = dto.minStock;
    if (dto.unitPrice !== undefined) updateData.unitPrice = dto.unitPrice;
    if (dto.supplier !== undefined) updateData.supplier = dto.supplier;
    if (dto.lotNumber !== undefined) updateData.lotNumber = dto.lotNumber;
    if (dto.expiresAt !== undefined) updateData.expiresAt = new Date(dto.expiresAt);
    return this.prisma.material.update({ where: { id }, data: updateData });
  }

  async remove(id: string, laboratoryId: string) {
    await this.findOne(id, laboratoryId);
    return this.prisma.material.delete({ where: { id } });
  }
}
