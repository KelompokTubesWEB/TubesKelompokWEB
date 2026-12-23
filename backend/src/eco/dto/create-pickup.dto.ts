import { IsDateString, IsNumber, IsOptional, IsString, Min, MinLength, MaxLength } from 'class-validator';
export class CreatePickupDto {
 @IsString() @MinLength(2) customerName: string;
 @IsString() phone: string;
 @IsString() @MinLength(5) address: string;
 @IsString() wasteType: string;
 @IsNumber() @Min(0.1) estimatedWeight: number;
 @IsDateString() pickupDate: string;
 @IsOptional() @IsString() @MaxLength(500) note?: string;
 @IsOptional() @IsString() bankId?: string;
 @IsOptional() @IsString() bankName?: string;
 @IsOptional() @IsString() wasteTypeName?: string;
}
