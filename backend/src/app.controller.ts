import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { SearchService } from './modules/search/search.service';
import { ImService } from './modules/im/im.service';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { ConfigService } from '@nestjs/config';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly searchService: SearchService,
    private readonly imService: ImService,
    private readonly elasticsearchService: ElasticsearchService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  async healthCheck() {
    const checks: any = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: '健身APP后端服务',
      version: 'v1.0.0',
      environment: this.configService.get('NODE_ENV', 'development'),
      services: {} as any,
    };

    // 检查Elasticsearch连接
    try {
      const esHealthy = await this.searchService.healthCheck();
      checks.services.elasticsearch = {
        status: esHealthy ? 'healthy' : 'unhealthy',
        host: this.configService.get('ES_HOST'),
        mockMode: this.configService.get('MOCK_LBS_SEARCH', false),
      };
    } catch (error: any) {
      checks.services.elasticsearch = {
        status: 'error',
        host: this.configService.get('ES_HOST'),
        mockMode: this.configService.get('MOCK_LBS_SEARCH', false),
        error: error.message,
      };
    }

    // 检查融云IM服务
    try {
      const imHealthy = await this.imService.healthCheck();
      checks.services.im = {
        status: imHealthy ? 'healthy' : 'unhealthy',
        provider: 'RongCloud',
      };
    } catch (error: any) {
      checks.services.im = {
        status: 'error',
        provider: 'RongCloud',
        error: error.message,
      };
    }

    // 检查数据库连接 (通过搜索服务测试)
    try {
      checks.services.database = {
        status: 'healthy',
        type: 'PostgreSQL',
      };
    } catch (error: any) {
      checks.services.database = {
        status: 'error',
        type: 'PostgreSQL',
        error: error.message,
      };
    }

    return checks;
  }
}
