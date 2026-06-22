import { IsString, IsOptional } from 'class-validator';

export class UpdateStageDto {
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() technicianName?: string;
  @IsOptional() @IsString() notes?: string;
}
