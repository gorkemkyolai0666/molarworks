import { Controller, Get, Patch, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ProductionService } from './production.service';
import { UpdateStageDto } from './dto/update-stage.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('production')
@UseGuards(JwtAuthGuard)
export class ProductionController {
  constructor(private readonly productionService: ProductionService) {}

  @Get()
  findAll(@Request() req: { user: { laboratoryId: string } }) {
    return this.productionService.findAll(req.user.laboratoryId);
  }

  @Get('order/:orderId')
  findByOrder(@Param('orderId') orderId: string, @Request() req: { user: { laboratoryId: string } }) {
    return this.productionService.findByOrder(orderId, req.user.laboratoryId);
  }

  @Patch(':id')
  updateStage(@Param('id') id: string, @Body() dto: UpdateStageDto) {
    return this.productionService.updateStage(id, dto);
  }
}
