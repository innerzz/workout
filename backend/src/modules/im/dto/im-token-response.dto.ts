import { ApiProperty } from '@nestjs/swagger';

/**
 * 融云 Token 数据 DTO
 * 遵循 openapi-p1-foundation-v3.yaml RongCloudTokenData schema
 */
export class RongCloudTokenDataDto {
  @ApiProperty({
    description: '用户ID (UUID格式)',
    example: '660e8400-e29b-41d4-a716-446655440001',
  })
  userId: string;

  @ApiProperty({
    description: '融云 Token (用于客户端初始化 RongIMLib)',
    example: 'YlNxMjIwNzI4MTk1NjY1NzY1NzY1NzY1NzY1NzY1...',
  })
  token: string;

  @ApiProperty({
    description: '融云服务器返回码 (200表示成功)',
    example: 200,
  })
  rongCloudCode: number;
}

/**
 * IM Token 响应 DTO
 * 遵循 P0.5 SuccessResponse 规范
 */
export class ImTokenResponseDto {
  @ApiProperty({ example: 200 })
  code: number;

  @ApiProperty({ example: 'success' })
  message: string;

  @ApiProperty({ type: RongCloudTokenDataDto })
  data: RongCloudTokenDataDto;

  @ApiProperty({ example: '2025-11-17T01:00:00Z' })
  timestamp: string;
}
