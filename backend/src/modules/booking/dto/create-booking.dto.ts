import {
  IsString,
  IsOptional,
  IsDateString,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * 创建预约DTO
 * 用户预约课程,创建待支付订单
 */
export class CreateBookingDto {
  @ApiProperty({
    description: '课程ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsString({ message: '课程ID必须是字符串' })
  courseId: string;

  @ApiPropertyOptional({
    description: '预约备注',
    example: '希望周末上课,早上9-11点最佳',
    maxLength: 500,
  })
  @IsOptional()
  @IsString({ message: '备注必须是字符串' })
  @MaxLength(500, { message: '备注最多500个字符' })
  notes?: string;

  @ApiPropertyOptional({
    description: '期望上课时间(ISO 8601格式)',
    example: '2025-11-20T09:00:00.000Z',
  })
  @IsOptional()
  @IsDateString({}, { message: '期望时间格式不正确' })
  preferredTime?: string;
}
