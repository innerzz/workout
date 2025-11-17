import { ApiProperty } from '@nestjs/swagger';
import {
  IsNumber,
  Min,
  Max,
  IsOptional,
  IsInt,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 搜索附近教练请求 DTO
 * 遵循 openapi-p1-foundation-v3.yaml
 */
export class SearchCoachesNearbyDto {
  @ApiProperty({
    description: '用户当前纬度',
    example: 39.9042,
    minimum: -90,
    maximum: 90,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(-90, { message: 'lat必须在-90到90之间' })
  @Max(90, { message: 'lat必须在-90到90之间' })
  lat: number;

  @ApiProperty({
    description: '用户当前经度 (V3统一为lng)',
    example: 116.4074,
    minimum: -180,
    maximum: 180,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(-180, { message: 'lng必须在-180到180之间' })
  @Max(180, { message: 'lng必须在-180到180之间' })
  lng: number;

  @ApiProperty({
    description: '搜索半径 (单位: 公里)',
    example: 5,
    minimum: 0.1,
    maximum: 50,
    default: 5,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.1)
  @Max(50)
  radius?: number = 5;

  @ApiProperty({
    description: '页码 (从1开始)',
    example: 1,
    minimum: 1,
    default: 1,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({
    description: '每页数量',
    example: 20,
    minimum: 1,
    maximum: 50,
    default: 20,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 20;

  @ApiProperty({
    description: '排序方式',
    example: 'distance:asc',
    enum: ['distance:asc', 'distance:desc', 'rating:desc'],
    default: 'distance:asc',
    required: false,
  })
  @IsOptional()
  @IsEnum(['distance:asc', 'distance:desc', 'rating:desc'], {
    message: 'sort只能是distance:asc, distance:desc或rating:desc',
  })
  sort?: string = 'distance:asc';
}

/**
 * 教练附近搜索结果摘要 DTO
 * 遵循 CoachNearbySummary schema
 */
export class CoachNearbySummaryDto {
  @ApiProperty({ example: '770e8400-e29b-41d4-a716-446655440002' })
  id: string;

  @ApiProperty({ example: '张伟' })
  realName: string;

  @ApiProperty({ example: '5年健身教练经验' })
  bio: string;

  @ApiProperty({ example: 4.8 })
  rating: number;

  @ApiProperty({ example: 128 })
  reviewCount: number;

  @ApiProperty({ example: 2.3, description: '距离(公里)' })
  distance: number;

  @ApiProperty({ example: '110101' })
  areaCode: string;
}

/**
 * 搜索附近教练响应 DTO
 */
export class SearchCoachesNearbyResponseDto {
  @ApiProperty({ example: 200 })
  code: number;

  @ApiProperty({ example: 'success' })
  message: string;

  @ApiProperty({
    type: 'object',
    properties: {
      items: {
        type: 'array',
        items: { $ref: '#/components/schemas/CoachNearbySummaryDto' },
      },
      total: { type: 'integer', example: 2 },
      page: { type: 'integer', example: 1 },
      limit: { type: 'integer', example: 20 },
    },
  })
  data: {
    items: CoachNearbySummaryDto[];
    total: number;
    page: number;
    limit: number;
  };

  @ApiProperty({ example: '2025-11-17T02:00:00Z' })
  timestamp: string;
}
