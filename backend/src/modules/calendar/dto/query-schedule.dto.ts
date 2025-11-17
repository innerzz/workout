import {
  IsOptional,
  IsDateString,
  IsEnum,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { OrderStatus } from '../../payment/entities/order.entity';

/**
 * 查询课程表DTO
 * 支持时间范围查询
 */
export class QueryScheduleDto {
  @ApiPropertyOptional({
    description: '开始时间(ISO 8601格式)',
    example: '2025-11-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString({}, { message: '开始时间格式不正确' })
  startTime?: string;

  @ApiPropertyOptional({
    description: '结束时间(ISO 8601格式)',
    example: '2025-11-30T23:59:59.000Z',
  })
  @IsOptional()
  @IsDateString({}, { message: '结束时间格式不正确' })
  endTime?: string;

  @ApiPropertyOptional({
    description: '订单状态筛选',
    enum: OrderStatus,
    example: OrderStatus.PAID,
  })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;
}
