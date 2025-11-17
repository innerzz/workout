import { ApiProperty } from '@nestjs/swagger';

export class FeedCardDto {
  @ApiProperty({
    description: '帖子ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id: string;

  @ApiProperty({
    description: '作者名称',
    example: '健身达人',
  })
  authorName: string;

  @ApiProperty({
    description: '头像URL',
    example: 'https://example.com/avatar.jpg',
    nullable: true,
  })
  avatarUrl?: string;

  @ApiProperty({
    description: '标题',
    example: '今天训练成果分享',
  })
  title: string;

  @ApiProperty({
    description: '内容预览',
    example: '今天在健身房训练了两小时...',
    nullable: true,
  })
  contentPreview?: string;

  @ApiProperty({
    description: '媒体URL',
    example: 'https://example.com/video.mp4',
  })
  mediaUrl: string;

  @ApiProperty({
    description: '模糊哈希',
    example: 'LhJ0w30B00of_3W9f^Nof8Rjr8^]',
    nullable: true,
  })
  blurHash?: string;

  @ApiProperty({
    description: '宽高比',
    example: 1.778,
    nullable: true,
  })
  aspectRatio?: number;

  @ApiProperty({
    description: '主色调',
    example: '#FF5722',
    nullable: true,
  })
  dominantColor?: string;

  @ApiProperty({
    description: '点赞数',
    example: 128,
    nullable: true,
  })
  likeCount?: number;

  @ApiProperty({
    description: '评论数',
    example: 35,
    nullable: true,
  })
  commentCount?: number;

  @ApiProperty({
    description: '发布时间',
    example: '2025-11-18T04:00:00.000Z',
  })
  createdAt: string;

  @ApiProperty({
    description: '距离（公里）',
    example: 1.23,
    nullable: true,
  })
  distance?: number;

  @ApiProperty({
    description: '评分',
    example: 4.5,
    nullable: true,
  })
  score?: number;
}
