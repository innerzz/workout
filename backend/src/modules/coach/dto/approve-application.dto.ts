import { IsOptional, IsNumber, IsString, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * y∆Y√3˜ DTO (S0.P20.3 8√)
 * Ô	¬p(éÀ CoachProfile Ñù·o
 */
export class ApproveApplicationDto {
  @ApiProperty({ description: '¨¶', example: 39.9042, required: false })
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiProperty({ description: 'œ¶', example: 116.4074, required: false })
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @ApiProperty({ description: '0:„', example: '110101', required: false })
  @IsOptional()
  @IsString()
  areaCode?: string;
}
