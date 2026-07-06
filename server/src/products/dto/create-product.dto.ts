import { IsString, IsNotEmpty, IsNumber, IsUrl, Min, IsOptional, IsArray, IsBoolean, ValidateIf } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  description: string;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  price: number;

  @IsOptional()
  @ValidateIf((object, value) => value !== null)
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  oldPrice?: number | null;

  @IsString()
  imageUrl: string;

  @IsOptional()
  @IsString()
  modelUrl?: string;

  @IsOptional()
  @IsString()
  videoUrl?: string;

  @IsNumber()
  @Type(() => Number)
  categoryId: number;

  @IsNumber({}, { each: true })
  @Type(() => Number)
  @IsOptional()
  compatibleProductIds?: number[];

  @IsOptional()
  characteristics?: { name: string; value: string }[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @IsBoolean()
  isKit?: boolean;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  kitItemIds?: number[];

  @IsOptional()
  @IsArray()
  sizes?: any[];
}
