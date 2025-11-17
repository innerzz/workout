import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { ConfigService } from '@nestjs/config';
import {
  SearchCoachesNearbyDto,
  CoachNearbySummaryDto,
} from './dto/search-coaches-nearby.dto';

/**
 * 搜索服务
 *
 * 职责:
 * - M3 LBS搜索 (geo_distance query)
 * - 查询 Elasticsearch coaches 索引
 *
 * SOP 遵从:
 * - M1-M4-SOP.md § 1.5: geo_distance 查询
 * - SOP 战术变更 (S0.P17): 临时绕过PG,直接查询ES伪造数据
 */
@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);
  private readonly COACHES_INDEX = 'coaches';

  constructor(
    private readonly elasticsearchService: ElasticsearchService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * 搜索附近的教练
   *
   * 实现 geo_distance 查询 (SOP 1.5)
   *
   * @param dto - 搜索参数 (lat, lng, radius, page, limit, sort)
   */
  async searchCoachesNearby(dto: SearchCoachesNearbyDto): Promise<{
    items: CoachNearbySummaryDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    // 检查是否启用MOCK模式
    const mockLbsSearch = this.configService.get<boolean>('MOCK_LBS_SEARCH', false);

    if (mockLbsSearch) {
      this.logger.warn('[searchNearby] MOCK LBS SEARCH MODE ENABLED - Returning mock data');
      return this.getMockCoachesNearby(dto);
    }

    try {
      this.logger.debug(
        `[searchNearby] lat=${dto.lat}, lng=${dto.lng}, radius=${dto.radius}km`,
      );

      // 构建 geo_distance query
      const geoQuery: any = {
        bool: {
          filter: {
            geo_distance: {
              distance: `${dto.radius}km`,
              location: {
                lat: dto.lat,
                lon: dto.lng, // ES内部使用lon,但接口使用lng
              },
            },
          },
        },
      };

      // 构建排序
      let sort: any[];
      if (dto.sort === 'rating:desc') {
        sort = [{ rating: { order: 'desc' } }];
      } else if (dto.sort === 'distance:desc') {
        sort = [
          {
            _geo_distance: {
              location: { lat: dto.lat, lon: dto.lng },
              order: 'desc',
              unit: 'km',
            },
          },
        ];
      } else {
        // distance:asc (默认)
        sort = [
          {
            _geo_distance: {
              location: { lat: dto.lat, lon: dto.lng },
              order: 'asc',
              unit: 'km',
            },
          },
        ];
      }

      // 执行搜索
      const from = (dto.page - 1) * dto.limit;
      const result = await this.elasticsearchService.search({
        index: this.COACHES_INDEX,
        body: {
          query: geoQuery,
          sort,
          from,
          size: dto.limit,
          _source: true, // 显式要求返回 _source (使用 script_fields 时默认不返回)
          // 计算距离
          script_fields: {
            distance: {
              script: {
                source: `
                  doc['location'].arcDistance(params.lat, params.lon) / 1000
                `,
                params: {
                  lat: dto.lat,
                  lon: dto.lng,
                },
              },
            },
          },
        },
      });

      this.logger.log(
        `[searchNearby] Found ${result.body.hits.total.value} coaches within ${dto.radius}km`,
      );

      // 转换结果
      const items: CoachNearbySummaryDto[] = result.body.hits.hits.map(
        (hit: any) => {
          const source = hit._source || {};
          const distance = hit.fields?.distance?.[0] || 0;

          return {
            id: source.id || hit._id,
            realName: source.realName || source.real_name || 'Unknown',
            bio: source.bio || '',
            rating: source.rating || 0,
            reviewCount: source.reviewCount || source.review_count || 0,
            distance: Math.round(distance * 10) / 10, // 保留1位小数
            areaCode: source.areaCode || source.area_code || '',
          };
        },
      );

      return {
        items,
        total: result.body.hits.total.value,
        page: dto.page,
        limit: dto.limit,
      };
    } catch (error) {
      this.logger.error('[searchNearby] FAILED', error.stack);

      // ES连接失败或索引不存在
      if (error.meta?.body?.error?.type === 'index_not_found_exception') {
        this.logger.warn(
          `[searchNearby] Index "${this.COACHES_INDEX}" not found. Returning empty result.`,
        );
        return {
          items: [],
          total: 0,
          page: dto.page,
          limit: dto.limit,
        };
      }

      // ES连接错误 (如连接 refused)
      if (error.message && (error.message.includes('connect ECONNREFUSED') || error.message.includes('Connection refused'))) {
        this.logger.error(`[searchNearby] Elasticsearch connection refused. Please ensure ES is running at ${this.configService.get('ES_HOST')}`);
        throw new BadRequestException({
          errorCode: 'ES_CONNECTION_ERROR',
          message: '搜索服务暂时不可用',
          detail: `Elasticsearch连接失败: ${error.message}. 请检查ES服务是否启动，或启用MOCK模式 (MOCK_LBS_SEARCH=true)`,
        });
      }

      // 参数验证错误
      if (error.name === 'ValidationException' || error.status === 400) {
        throw error;
      }

      // 其他错误
      this.logger.error(`[searchNearby] Unexpected error: ${error.message}`, error.stack);
      throw new BadRequestException({
        errorCode: 'SEARCH_FAILED',
        message: '搜索失败',
        detail: error.message,
      });
    }
  }

  /**
   * 获取MOCK教练数据（用于开发环境）
   */
  private getMockCoachesNearby(dto: SearchCoachesNearbyDto): {
    items: CoachNearbySummaryDto[];
    total: number;
    page: number;
    limit: number;
  } {
    // 模拟一些教练数据
    const mockCoaches: CoachNearbySummaryDto[] = [
      {
        id: 'coach-001',
        realName: '张教练',
        bio: '专业健身教练，5年教学经验，擅长力量训练和减脂塑形',
        rating: 4.8,
        reviewCount: 128,
        distance: 0.5,
        areaCode: '110101',
      },
      {
        id: 'coach-002',
        realName: '李教练',
        bio: '瑜伽和普拉提专家，注重身心平衡，帮助学员改善体态',
        rating: 4.9,
        reviewCount: 95,
        distance: 1.2,
        areaCode: '110102',
      },
      {
        id: 'coach-003',
        realName: '王教练',
        bio: 'CrossFit认证教练，高强度间歇训练专家，帮助学员突破极限',
        rating: 4.7,
        reviewCount: 87,
        distance: 2.1,
        areaCode: '110105',
      },
      {
        id: 'coach-004',
        realName: '刘教练',
        bio: '康复训练专家，专注于运动损伤预防和康复指导',
        rating: 4.6,
        reviewCount: 63,
        distance: 3.0,
        areaCode: '110106',
      },
      {
        id: 'coach-005',
        realName: '陈教练',
        bio: '营养学背景，结合饮食和运动提供全方位健康指导',
        rating: 4.8,
        reviewCount: 112,
        distance: 1.8,
        areaCode: '110108',
      },
    ];

    // 根据搜索半径过滤
    const filteredCoaches = mockCoaches.filter(coach => coach.distance <= dto.radius);

    // 根据排序规则排序
    let sortedCoaches = [...filteredCoaches];
    if (dto.sort === 'rating:desc') {
      sortedCoaches.sort((a, b) => b.rating - a.rating);
    } else if (dto.sort === 'distance:desc') {
      sortedCoaches.sort((a, b) => b.distance - a.distance);
    } else {
      // distance:asc (默认)
      sortedCoaches.sort((a, b) => a.distance - b.distance);
    }

    // 分页
    const from = (dto.page - 1) * dto.limit;
    const paginatedCoaches = sortedCoaches.slice(from, from + dto.limit);

    return {
      items: paginatedCoaches,
      total: filteredCoaches.length,
      page: dto.page,
      limit: dto.limit,
    };
  }

  /**
   * 健康检查: 验证ES连接
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.elasticsearchService.ping();
      return true;
    } catch (error) {
      this.logger.error('[Health Check] ES is not responding', error.stack);
      return false;
    }
  }
}
