import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, IsEnum, Max, Min } from 'class-validator';

export enum FeedSortEnum {
  DISTANCE_ASC = 'distance:asc',
  DISTANCE_DESC = 'distance:desc',
  CREATED_AT_DESC = 'createdAt:desc',
}

export class FeedNearbyRequestDto {
  @ApiProperty({
    description: '纬度',
    example: 39.9042,
    minimum: -90,
    maximum: 90,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat: number;

  @ApiProperty({
    description: '经度',
    example: 116.4074,
    minimum: -180,
    maximum: 180,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng: number;

  @ApiProperty({
    description: '搜索半径（公里）',
    example: 5,
    required: false,
    minimum: 0.1,
    maximum: 50,
    default: 5,
  })
  @IsOptional()
  @IsNumber()
  @Min(0.1)
  @Max(50)
  radius?: number = 5;

  @ApiProperty({
    description: '页码',
    example: 1,
    required: false,
    minimum: 1,
    default: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiProperty({
    description: '每页数量',
    example: 20,
    required: false,
    minimum: 1,
    maximum: 50,
    default: 20,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50)
  limit?: number = 20;

  @ApiProperty({
    description: '排序方式',
    example: 'distance:asc',
    required: false,
    enum: FeedSortEnum,
    default: FeedSortEnum.DISTANCE_ASC,
  })
  @IsOptional()
  @IsEnum(FeedSortEnum)
  sort?: FeedSortEnum = FeedSortEnum.DISTANCE_ASC;
}
