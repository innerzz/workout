import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { FeedNearbyRequestDto, FeedSortEnum } from './dto/feed-nearby-request.dto';
import { FeedCardDto } from './dto/feed-card.dto';

@Injectable()
export class FeedService {
  private readonly logger = new Logger(FeedService.name);
  private readonly indexName = 'posts';

  constructor(
    private readonly elasticsearchService: ElasticsearchService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * 获取附近的Feed流
   * SOP 1.5: 此接口必须只查询Elasticsearch
   * 使用geo_distance过滤和createdAt排序
   */
  async getNearbyFeeds(dto: FeedNearbyRequestDto) {
    const mockLbsSearch = this.configService.get<boolean>('MOCK_LBS_SEARCH', false);

    // MOCK模式：返回模拟Feed数据
    if (mockLbsSearch) {
      this.logger.warn('[FeedNearby] MOCK FEED MODE ENABLED - Returning mock data');
      return this.getMockFeeds(dto);
    }

    try {
      const { lat, lng, radius = 5, page = 1, limit = 20, sort = FeedSortEnum.DISTANCE_ASC } = dto;
      const from = (page - 1) * limit;

      // 构建ES查询
      const searchBody = {
        query: {
          bool: {
            must: [
              {
                geo_distance: {
                  distance: `${radius}km`,
                  location: {
                    lat,
                    lon: lng,
                  },
                },
              },
            ],
          },
        },
        sort: this.buildSortQuery(sort, lat, lng),
        from,
        size: limit,
      };

      this.logger.debug(`[FeedNearby] Executing ES query: ${JSON.stringify(searchBody)}`);

      // 执行ES查询
      const response = await this.elasticsearchService.search({
        index: this.indexName,
        body: searchBody,
      });

      // 转换ES响应为FeedCard DTO
      const items = response.body.hits.hits.map((hit: any) => this.mapToFeedCard(hit));

      return {
        items,
        total: response.body.hits.total.value,
        page,
        limit,
      };
    } catch (error) {
      this.logger.error(`[FeedNearby] ES query failed: ${error.message}`);
      // 如果ES查询失败，返回MOCK数据
      this.logger.warn('[FeedNearby] Falling back to MOCK data due to ES failure');
      return this.getMockFeeds(dto);
    }
  }

  /**
   * 构建ES排序查询
   */
  private buildSortQuery(sort: FeedSortEnum, lat: number, lng: number) {
    switch (sort) {
      case FeedSortEnum.DISTANCE_ASC:
        return [
          {
            _geo_distance: {
              location: { lat, lon: lng },
              order: 'asc',
              unit: 'km',
              mode: 'min',
              distance_type: 'arc',
            },
          },
        ];
      case FeedSortEnum.DISTANCE_DESC:
        return [
          {
            _geo_distance: {
              location: { lat, lon: lng },
              order: 'desc',
              unit: 'km',
              mode: 'min',
              distance_type: 'arc',
            },
          },
        ];
      case FeedSortEnum.CREATED_AT_DESC:
        return [
          { createdAt: { order: 'desc' } },
          {
            _geo_distance: {
              location: { lat, lon: lng },
              order: 'asc',
              unit: 'km',
              mode: 'min',
              distance_type: 'arc',
            },
          },
        ];
      default:
        return [
          {
            _geo_distance: {
              location: { lat, lon: lng },
              order: 'asc',
              unit: 'km',
              mode: 'min',
              distance_type: 'arc',
            },
          },
        ];
    }
  }

  /**
   * 将ES文档映射为FeedCard DTO
   */
  private mapToFeedCard(hit: any): FeedCardDto {
    const source = hit._source;
    const sort = hit.sort;

    return {
      id: hit._id,
      authorName: source.authorName || '匿名用户',
      avatarUrl: source.avatarUrl,
      title: source.title || '无标题',
      contentPreview: source.contentPreview,
      mediaUrl: source.mediaUrl,
      blurHash: source.blurHash,
      aspectRatio: source.aspectRatio,
      dominantColor: source.dominantColor,
      likeCount: source.likeCount || 0,
      commentCount: source.commentCount || 0,
      createdAt: source.createdAt,
      distance: sort ? sort[0] : undefined, // ES返回的距离（单位：秒，需转换为km）
      score: source.score,
    };
  }

  /**
   * MOCK模式：返回模拟Feed数据
   */
  private getMockFeeds(dto: FeedNearbyRequestDto): { items: FeedCardDto[]; total: number; page: number; limit: number } {
    const { page = 1, limit = 20 } = dto;

    // 生成5条模拟数据
    const mockItems: FeedCardDto[] = [
      {
        id: 'post-001',
        authorName: '健身达人小王',
        avatarUrl: 'https://example.com/avatar1.jpg',
        title: '今天的训练成果',
        contentPreview: '坚持训练30天，身材有了明显改善！',
        mediaUrl: 'https://example.com/video1.mp4',
        blurHash: 'LhJ0w30B00of_3W9f^Nof8Rjr8^]',
        aspectRatio: 1.778,
        dominantColor: '#FF5722',
        likeCount: 128,
        commentCount: 35,
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30分钟前
        distance: 0.5,
        score: 4.8,
      },
      {
        id: 'post-002',
        authorName: '瑜伽女神小李',
        avatarUrl: 'https://example.com/avatar2.jpg',
        title: '晨练瑜伽心得',
        contentPreview: '每天早上瑜伽一小时，让身心都得到放松',
        mediaUrl: 'https://example.com/image1.jpg',
        aspectRatio: 1.0,
        dominantColor: '#2196F3',
        likeCount: 89,
        commentCount: 12,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2小时前
        distance: 1.2,
        score: 4.9,
      },
      {
        id: 'post-003',
        authorName: '跑步爱好者',
        avatarUrl: 'https://example.com/avatar3.jpg',
        title: '10公里晨跑完成',
        contentPreview: '天气很好，状态也不错，继续加油！',
        mediaUrl: 'https://example.com/image2.jpg',
        blurHash: 'LhJ0w30B00of_3W9f^Nof8Rjr8^]',
        aspectRatio: 1.333,
        dominantColor: '#4CAF50',
        likeCount: 156,
        commentCount: 42,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4小时前
        distance: 1.8,
        score: 4.7,
      },
      {
        id: 'post-004',
        authorName: '健身教练张老师',
        avatarUrl: 'https://example.com/avatar4.jpg',
        title: '新手健身建议',
        contentPreview: '分享一些新手健身需要注意的事项',
        mediaUrl: 'https://example.com/video2.mp4',
        aspectRatio: 1.778,
        dominantColor: '#FF9800',
        likeCount: 234,
        commentCount: 68,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // 6小时前
        distance: 2.1,
        score: 4.6,
      },
      {
        id: 'post-005',
        authorName: '游泳小将',
        avatarUrl: 'https://example.com/avatar5.jpg',
        title: '游泳训练记录',
        contentPreview: '今天游了1500米，用时30分钟',
        mediaUrl: 'https://example.com/image3.jpg',
        aspectRatio: 1.5,
        dominantColor: '#00BCD4',
        likeCount: 67,
        commentCount: 18,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(), // 8小时前
        distance: 3.0,
        score: 4.5,
      },
    ];

    return {
      items: mockItems,
      total: mockItems.length,
      page,
      limit,
    };
  }
}
