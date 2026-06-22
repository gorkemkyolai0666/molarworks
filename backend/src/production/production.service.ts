import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateStageDto } from './dto/update-stage.dto';

@Injectable()
export class ProductionService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(laboratoryId: string) {
    return this.prisma.order.findMany({
      where: {
        laboratoryId,
        status: { notIn: ['delivered', 'cancelled'] as any },
      },
      include: {
        dentist: { select: { fullName: true } },
        stages: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: [{ priority: 'asc' }, { dueDate: 'asc' }],
    });
  }

  async findByOrder(orderId: string, laboratoryId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, laboratoryId },
      include: { stages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!order) throw new NotFoundException('Sipariş bulunamadı');
    return order.stages;
  }

  async updateStage(id: string, dto: UpdateStageDto) {
    const stage = await this.prisma.productionStage.findUnique({ where: { id } });
    if (!stage) throw new NotFoundException('Üretim aşaması bulunamadı');

    const now = new Date();
    const data: Record<string, unknown> = {};
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.technicianName !== undefined) data.technicianName = dto.technicianName;
    if (dto.notes !== undefined) data.notes = dto.notes;

    if (dto.status === 'in_progress' && !stage.startedAt) {
      data.startedAt = now;
    }
    if (dto.status === 'completed') {
      data.completedAt = now;
    }

    const updated = await this.prisma.productionStage.update({ where: { id }, data });

    const allStages = await this.prisma.productionStage.findMany({
      where: { orderId: stage.orderId },
      orderBy: { createdAt: 'asc' },
    });

    const allCompleted = allStages.every((s) => s.status === 'completed' || s.status === 'skipped');
    const anyInProgress = allStages.some((s) => s.status === 'in_progress');
    const stageNames = ['received', 'modeling', 'casting', 'porcelain', 'polishing', 'quality_check', 'ready'];
    const completedCount = allStages.filter((s) => s.status === 'completed').length;

    let orderStatus = 'received';
    if (allCompleted) {
      orderStatus = 'ready';
    } else if (completedCount > 0 && completedCount < stageNames.length) {
      orderStatus = stageNames[Math.min(completedCount, stageNames.length - 1)];
    }

    await this.prisma.order.update({
      where: { id: stage.orderId },
      data: { status: orderStatus as any },
    });

    return updated;
  }
}
