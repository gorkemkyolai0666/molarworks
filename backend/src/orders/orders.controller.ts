import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  findAll(@Request() req: { user: { laboratoryId: string } }) {
    return this.ordersService.findAll(req.user.laboratoryId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: { user: { laboratoryId: string } }) {
    return this.ordersService.findOne(id, req.user.laboratoryId);
  }

  @Post()
  create(@Body() dto: CreateOrderDto, @Request() req: { user: { laboratoryId: string } }) {
    return this.ordersService.create(dto, req.user.laboratoryId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateOrderDto, @Request() req: { user: { laboratoryId: string } }) {
    return this.ordersService.update(id, dto, req.user.laboratoryId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: { user: { laboratoryId: string } }) {
    return this.ordersService.remove(id, req.user.laboratoryId);
  }
}
