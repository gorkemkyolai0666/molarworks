import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats(laboratoryId: string) {
    const [
      totalOrders,
      activeOrders,
      readyOrders,
      urgentOrders,
      totalDentists,
      totalMaterials,
      totalInvoices,
      unpaidInvoices,
      recentOrders,
      laboratory,
    ] = await Promise.all([
      this.prisma.order.count({ where: { laboratoryId } }),
      this.prisma.order.count({ where: { laboratoryId, status: { notIn: ['delivered', 'cancelled', 'ready'] as any } } }),
      this.prisma.order.count({ where: { laboratoryId, status: 'ready' } }),
      this.prisma.order.count({ where: { laboratoryId, priority: 'urgent', status: { notIn: ['delivered', 'cancelled'] as any } } }),
      this.prisma.dentist.count({ where: { laboratoryId } }),
      this.prisma.material.count({ where: { laboratoryId } }),
      this.prisma.invoice.count({ where: { laboratoryId } }),
      this.prisma.invoice.count({ where: { laboratoryId, status: { in: ['sent', 'overdue'] as any } } }),
      this.prisma.order.findMany({
        where: { laboratoryId },
        include: { dentist: { select: { fullName: true } }, stages: { orderBy: { createdAt: 'asc' } } },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      this.prisma.laboratory.findUnique({ where: { id: laboratoryId } }),
    ]);

    const allMaterials = await this.prisma.material.findMany({
      where: { laboratoryId },
      select: { currentStock: true, minStock: true },
    });
    const lowStockMaterials = allMaterials.filter((m) => m.minStock > 0 && m.currentStock <= m.minStock).length;

    const monthlyRevenue = await this.prisma.invoice.aggregate({
      where: {
        laboratoryId,
        status: 'paid',
        issueDate: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
      _sum: { total: true },
    });

    return {
      totalOrders,
      activeOrders,
      readyOrders,
      urgentOrders,
      totalDentists,
      totalMaterials,
      lowStockMaterials,
      totalInvoices,
      unpaidInvoices,
      monthlyRevenue: monthlyRevenue._sum.total || 0,
      recentOrders,
      laboratory,
    };
  }
}
