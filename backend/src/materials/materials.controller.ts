import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { MaterialsService } from './materials.service';
import { CreateMaterialDto } from './dto/create-material.dto';
import { UpdateMaterialDto } from './dto/update-material.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('materials')
@UseGuards(JwtAuthGuard)
export class MaterialsController {
  constructor(private readonly materialsService: MaterialsService) {}

  @Get()
  findAll(@Request() req: { user: { laboratoryId: string } }) {
    return this.materialsService.findAll(req.user.laboratoryId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: { user: { laboratoryId: string } }) {
    return this.materialsService.findOne(id, req.user.laboratoryId);
  }

  @Post()
  create(@Body() dto: CreateMaterialDto, @Request() req: { user: { laboratoryId: string } }) {
    return this.materialsService.create(dto, req.user.laboratoryId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMaterialDto, @Request() req: { user: { laboratoryId: string } }) {
    return this.materialsService.update(id, dto, req.user.laboratoryId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: { user: { laboratoryId: string } }) {
    return this.materialsService.remove(id, req.user.laboratoryId);
  }
}
