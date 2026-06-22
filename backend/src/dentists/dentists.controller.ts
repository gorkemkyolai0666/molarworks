import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { DentistsService } from './dentists.service';
import { CreateDentistDto } from './dto/create-dentist.dto';
import { UpdateDentistDto } from './dto/update-dentist.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('dentists')
@UseGuards(JwtAuthGuard)
export class DentistsController {
  constructor(private readonly dentistsService: DentistsService) {}

  @Get()
  findAll(@Request() req: { user: { laboratoryId: string } }) {
    return this.dentistsService.findAll(req.user.laboratoryId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: { user: { laboratoryId: string } }) {
    return this.dentistsService.findOne(id, req.user.laboratoryId);
  }

  @Post()
  create(@Body() dto: CreateDentistDto, @Request() req: { user: { laboratoryId: string } }) {
    return this.dentistsService.create(dto, req.user.laboratoryId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDentistDto, @Request() req: { user: { laboratoryId: string } }) {
    return this.dentistsService.update(id, dto, req.user.laboratoryId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: { user: { laboratoryId: string } }) {
    return this.dentistsService.remove(id, req.user.laboratoryId);
  }
}
