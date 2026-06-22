import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';

@Injectable()
export class InvoicesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(laboratoryId: string) {
    return this.prisma.invoice.findMany({
      where: { laboratoryId },
      include: {
        dentist: { select: { fullName: true, clinicName: true } },
        _count: { select: { items: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, laboratoryId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, laboratoryId },
      include: {
        dentist: true,
        items: { include: { order: { select: { orderNumber: true } } } },
      },
    });
    if (!invoice) throw new NotFoundException('Fatura bulunamadı');
    return invoice;
  }

  async create(dto: CreateInvoiceDto, laboratoryId: string) {
    const subtotal = dto.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const taxRate = dto.taxRate ?? 20;
    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount;

    return this.prisma.invoice.create({
      data: {
        invoiceNumber: dto.invoiceNumber,
        status: 'draft',
        issueDate: dto.issueDate ? new Date(dto.issueDate) : new Date(),
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        subtotal,
        taxRate,
        taxAmount,
        total,
        notes: dto.notes || '',
        dentistId: dto.dentistId,
        laboratoryId,
        items: {
          create: dto.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.quantity * item.unitPrice,
            orderId: item.orderId || null,
          })),
        },
      },
      include: { items: true, dentist: { select: { fullName: true } } },
    });
  }

  async update(id: string, dto: UpdateInvoiceDto, laboratoryId: string) {
    await this.findOne(id, laboratoryId);
    const updateData: Record<string, unknown> = {};
    if (dto.status !== undefined) updateData.status = dto.status;
    if (dto.notes !== undefined) updateData.notes = dto.notes;
    if (dto.dueDate !== undefined) updateData.dueDate = new Date(dto.dueDate);
    return this.prisma.invoice.update({
      where: { id },
      data: updateData,
      include: { items: true, dentist: { select: { fullName: true } } },
    });
  }

  async remove(id: string, laboratoryId: string) {
    await this.findOne(id, laboratoryId);
    return this.prisma.invoice.delete({ where: { id } });
  }
}
