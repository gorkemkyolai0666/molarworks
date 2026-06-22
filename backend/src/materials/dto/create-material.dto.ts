import { IsString, IsOptional, IsNumber } from 'class-validator';

export class CreateMaterialDto {
  @IsString() name: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() unit?: string;
  @IsOptional() @IsNumber() currentStock?: number;
  @IsOptional() @IsNumber() minStock?: number;
  @IsOptional() @IsNumber() unitPrice?: number;
  @IsOptional() @IsString() supplier?: string;
  @IsOptional() @IsString() lotNumber?: string;
  @IsOptional() @IsString() expiresAt?: string;
}
