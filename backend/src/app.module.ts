import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { MetaModule } from './modules/meta/meta.module';
import { ImModule } from './modules/im/im.module';
import { SearchModule } from './modules/search/search.module';
import { CoachModule } from './modules/coach/coach.module';
import { FilesModule } from './modules/files/files.module';
import { FeedModule } from './modules/feed/feed.module';
import { PostsModule } from './modules/posts/posts.module';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';

@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // 数据库模块
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', 'postgres'),
        database: configService.get('DB_DATABASE', 'workout_plan'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: false, // 永远禁用自动同步,必须使用 migration
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),

    // 业务模块
    UserModule,
    AuthModule,
    MetaModule,
    ImModule, // M4 IM (融云集成)
    SearchModule, // M3 LBS搜索 (Elasticsearch)
    CoachModule, // M1 教练管理
    FilesModule, // M2 UGC 文件上传 (OSS STS)
    FeedModule, // M2 UGC Feed流 (Elasticsearch)
    PostsModule, // M2 UGC 内容发布 (PG + ES双写)
    // CourseModule,
    // PaymentModule,
    // SocialModule,
    // CalendarModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
