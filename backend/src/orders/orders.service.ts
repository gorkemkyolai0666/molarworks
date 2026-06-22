import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(laboratoryId: string) {
    return this.prisma.order.findMany({
      where: { laboratoryId },
      include: {
        dentist: { select: { fullName: true, clinicName: true } },
        stages: { orderBy: { createdAt: 'asc' } },
        _count: { select: { materialUsages: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, laboratoryId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id, laboratoryId },
      include: {
        dentist: true,
        stages: { orderBy: { createdAt: 'asc' } },
        materialUsages: { include: { material: { select: { name: true, unit: true } } } },
      },
    });
    if (!order) throw new NotFoundException('Sipariş bulunamadı');
    return order;
  }

  async create(dto: CreateOrderDto, laboratoryId: string) {
    const data: Prisma.OrderUncheckedCreateInput = {
      orderNumber: dto.orderNumber,
      prostheticType: dto.prostheticType as any,
      toothNumbers: dto.toothNumbers || '',
      shade: (dto.shade || 'A2') as any,
      priority: (dto.priority || 'normal') as any,
      notes: dto.notes || '',
      patientName: dto.patientName || '',
      dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
      price: dto.price || 0,
      dentistId: dto.dentistId,
      laboratoryId,
    };

    const order = await this.prisma.order.create({ data });

    const defaultStages = ['Ölçü Alımı', 'Model Döküm', 'Altyapı Döküm', 'Porselen Kaplama', 'Cilalama', 'Kalite Kontrol'];
    await this.prisma.productionStage.createMany({
      data: defaultStages.map((stageName) => ({
        stageName,
        status: 'pending' as const,
        orderId: order.id,
      })),
    });

    return this.findOne(order.id, laboratoryId);
  }

  async update(id: string, dto: UpdateOrderDto, laboratoryId: string) {
    await this.findOne(id, laboratoryId);
    const updateData: Prisma.OrderUncheckedUpdateInput = {};
    if (dto.orderNumber !== undefined) updateData.orderNumber = dto.orderNumber;
    if (dto.prostheticType !== undefined) updateData.prostheticType = dto.prostheticType as any;
    if (dto.toothNumbers !== undefined) updateData.toothNumbers = dto.toothNumbers;
    if (dto.shade !== undefined) updateData.shade = dto.shade as any;
    if (dto.priority !== undefined) updateData.priority = dto.priority as any;
    if (dto.notes !== undefined) updateData.notes = dto.notes;
    if (dto.patientName !== undefined) updateData.patientName = dto.patientName;
    if (dto.dueDate !== undefined) updateData.dueDate = new Date(dto.dueDate);
    if (dto.price !== undefined) updateData.price = dto.price;
    if (dto.dentistId !== undefined) updateData.dentistId = dto.dentistId;
    if ((dto as any).status !== undefined) updateData.status = (dto as any).status as any;

    return this.prisma.order.update({
      where: { id },
      data: updateData,
      include: { dentist: { select: { fullName: true } }, stages: { orderBy: { createdAt: 'asc' } } },
    });
  }

  async remove(id: string, laboratoryId: string) {
    await this.findOne(id, laboratoryId);
    return this.prisma.order.delete({ where: { id } });
  }
}
