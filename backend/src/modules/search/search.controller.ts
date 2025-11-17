import {
  Controller,
  Get,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { SearchService } from './search.service';
import {
  SearchCoachesNearbyDto,
  SearchCoachesNearbyResponseDto,
} from './dto/search-coaches-nearby.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * 搜索控制器
 *
 * 遵循契约:
 * - openapi-p1-foundation-v3.yaml
 * - M3 (LBS搜索) 模块
 *
 * 端点:
 * - GET /api/v1/search/coaches/nearby - 搜索附近教练 (@前总 S0 阻塞点)
 */
@ApiTags('M3 - LBS搜索')
@Controller('search')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  /**
   * GET /api/v1/search/coaches/nearby
   *
   * 搜索附近的教练 (基于LBS)
   *
   * 契约遵从:
   * - openapi-p1-foundation-v3.yaml L:600-733
   * - geo_distance query (SOP 1.5)
   *
   * S0.P17 战术变更:
   * - 数据源: Elasticsearch (coaches 索引)
   * - 当前阶段: 使用手动Seed的伪造数据
   * - M1上线后: 数据将来自POST /coach-applications/approve的双写逻辑
   */
  @Get('coaches/nearby')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '搜索附近的教练',
    description: `
## 用途
基于用户当前经纬度,搜索附近的认证教练。

## 数据源
- Elasticsearch (coaches 索引)
- geo_distance query
- MOCK模式: 开发环境可返回模拟数据 (MOCK_LBS_SEARCH=true)

## 使用场景
\`\`\`typescript
// 前端示例代码:
const { data } = await fetch('/api/v1/search/coaches/nearby?lat=39.9&lng=116.4&radius=5', {
  headers: { Authorization: 'Bearer <accessToken>' }
}).then(r => r.json());

// data.items[0].distance === 2.3 (公里)
\`\`\`

## 错误处理
- 参数验证失败: 返回具体错误信息
- ES连接失败: 提示检查ES服务或启用MOCK模式
- MOCK模式: 开发环境自动返回模拟数据

## 注意
- V3已统一使用lng (不再使用lon)
- distance字段为计算距离(公里),保留1位小数
- 支持3种排序: distance:asc, distance:desc, rating:desc
- 可通过/health检查ES和IM服务状态
    `,
  })
  @ApiQuery({
    name: 'lat',
    required: true,
    type: Number,
    description: '用户当前纬度',
    example: 39.9042,
  })
  @ApiQuery({
    name: 'lng',
    required: true,
    type: Number,
    description: '用户当前经度 (V3统一为lng)',
    example: 116.4074,
  })
  @ApiQuery({
    name: 'radius',
    required: false,
    type: Number,
    description: '搜索半径 (公里)',
    example: 5,
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: '页码 (从1开始)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: '每页数量',
    example: 20,
  })
  @ApiQuery({
    name: 'sort',
    required: false,
    enum: ['distance:asc', 'distance:desc', 'rating:desc'],
    description: '排序方式',
    example: 'distance:asc',
  })
  @ApiResponse({
    status: 200,
    description: '成功返回附近教练列表',
    type: SearchCoachesNearbyResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: '参数错误 (经纬度无效) 或 Elasticsearch连接失败',
  })
  @ApiResponse({
    status: 401,
    description: '未授权 (accessToken 无效或过期)',
  })
  async searchCoachesNearby(
    @Query() dto: SearchCoachesNearbyDto,
  ): Promise<SearchCoachesNearbyResponseDto> {
    const result = await this.searchService.searchCoachesNearby(dto);

    return {
      code: 200,
      message: 'success',
      data: result,
      timestamp: new Date().toISOString(),
    };
  }
}
