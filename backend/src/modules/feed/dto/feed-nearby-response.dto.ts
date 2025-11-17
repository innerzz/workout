import { ApiProperty } from '@nestjs/swagger';
import { FeedCardDto } from './feed-card.dto';

export class FeedNearbyResponseDto {
  @ApiProperty({
    description: 'Feed卡片列表',
    type: [FeedCardDto],
  })
  items: FeedCardDto[];

  @ApiProperty({
    description: '总数量',
    example: 100,
  })
  total: number;

  @ApiProperty({
    description: '当前页码',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: '每页数量',
    example: 20,
  })
  limit: number;
}
