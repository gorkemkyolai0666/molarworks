import { IsString, IsOptional, IsNumber, IsEnum } from 'class-validator';

export class CreateOrderDto {
  @IsString() orderNumber: string;
  @IsString() prostheticType: string;
  @IsOptional() @IsString() toothNumbers?: string;
  @IsOptional() @IsString() shade?: string;
  @IsOptional() @IsString() priority?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() patientName?: string;
  @IsOptional() @IsString() dueDate?: string;
  @IsOptional() @IsNumber() price?: number;
  @IsString() dentistId: string;
}
