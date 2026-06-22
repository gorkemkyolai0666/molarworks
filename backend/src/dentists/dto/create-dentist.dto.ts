import { IsString, IsOptional, IsEmail } from 'class-validator';

export class CreateDentistDto {
  @IsString() fullName: string;
  @IsOptional() @IsString() clinicName?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() taxId?: string;
  @IsOptional() @IsString() notes?: string;
}
