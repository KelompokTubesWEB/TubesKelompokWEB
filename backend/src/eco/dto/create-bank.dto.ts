import { ArrayMinSize, IsArray, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateBankDto {
  @IsString() @MinLength(3) @MaxLength(120) name: string;
  @IsString() @MinLength(5) @MaxLength(240) address: string;
  @IsString() @MinLength(3) @MaxLength(100) hours: string;
  @IsArray() @ArrayMinSize(1) @IsString({ each: true }) acceptedTypes: string[];
  @IsString() @MinLength(5) @MaxLength(500) description: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
}
