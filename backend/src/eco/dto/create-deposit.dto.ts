import { IsDateString, IsInt, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateDepositDto {
  @IsString() @MinLength(2) customerName: string;
  @IsString() wasteType: string;
  @IsNumber() @Min(0.01) weightKg: number;
  @IsInt() @Min(0) pricePerKg: number;
  @IsOptional() @IsDateString() date?: string;
  @IsOptional() @IsString() bankId?: string;
}
