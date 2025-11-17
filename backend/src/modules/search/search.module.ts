import { Module } from '@nestjs/common';
import { ElasticsearchModule } from '@nestjs/elasticsearch';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';

/**
 * 搜索模块
 *
 * 职责:
 * - M3 (LBS搜索) Elasticsearch集成
 * - 提供附近教练搜索接口 (@前总 S0 阻塞点)
 *
 * 依赖:
 * - ConfigModule: 读取 ES_HOST
 * - ElasticsearchModule: Elasticsearch 7.17.0 客户端
 */
@Module({
  imports: [
    ElasticsearchModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        node: configService.get<string>('ES_HOST', 'http://localhost:9200'),
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [SearchController],
  providers: [SearchService],
  exports: [SearchService, ElasticsearchModule], // 导出供其他模块使用 (如M1双写时调用)
})
export class SearchModule {}
