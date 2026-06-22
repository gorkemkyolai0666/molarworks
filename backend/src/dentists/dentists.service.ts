import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDentistDto } from './dto/create-dentist.dto';
import { UpdateDentistDto } from './dto/update-dentist.dto';

@Injectable()
export class DentistsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(laboratoryId: string) {
    return this.prisma.dentist.findMany({
      where: { laboratoryId },
      include: { _count: { select: { orders: true, invoices: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, laboratoryId: string) {
    const dentist = await this.prisma.dentist.findFirst({
      where: { id, laboratoryId },
      include: { orders: { orderBy: { createdAt: 'desc' }, take: 10 }, _count: { select: { orders: true, invoices: true } } },
    });
    if (!dentist) throw new NotFoundException('Diş hekimi bulunamadı');
    return dentist;
  }

  async create(dto: CreateDentistDto, laboratoryId: string) {
    return this.prisma.dentist.create({
      data: { ...dto, laboratoryId },
    });
  }

  async update(id: string, dto: UpdateDentistDto, laboratoryId: string) {
    await this.findOne(id, laboratoryId);
    return this.prisma.dentist.update({ where: { id }, data: dto });
  }

  async remove(id: string, laboratoryId: string) {
    await this.findOne(id, laboratoryId);
    return this.prisma.dentist.delete({ where: { id } });
  }
}
