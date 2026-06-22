import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('invoices')
@UseGuards(JwtAuthGuard)
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Get()
  findAll(@Request() req: { user: { laboratoryId: string } }) {
    return this.invoicesService.findAll(req.user.laboratoryId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: { user: { laboratoryId: string } }) {
    return this.invoicesService.findOne(id, req.user.laboratoryId);
  }

  @Post()
  create(@Body() dto: CreateInvoiceDto, @Request() req: { user: { laboratoryId: string } }) {
    return this.invoicesService.create(dto, req.user.laboratoryId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateInvoiceDto, @Request() req: { user: { laboratoryId: string } }) {
    return this.invoicesService.update(id, dto, req.user.laboratoryId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: { user: { laboratoryId: string } }) {
    return this.invoicesService.remove(id, req.user.laboratoryId);
  }
}
