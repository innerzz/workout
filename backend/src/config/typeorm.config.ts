import { DataSource } from 'typeorm';
import { config } from 'dotenv';

// 加载环境变量
config();

/**
 * TypeORM CLI 配置
 * 用于执行迁移命令: npm run migration:run, migration:revert 等
 *
 * 注意: 此配置仅用于 CLI 工具,应用运行时使用 app.module.ts 中的配置
 */
export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'workout_plan',

  // 实体文件路径
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],

  // 迁移文件路径
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],

  // 生产环境必须禁用自动同步
  synchronize: false,

  // 启用日志以便调试
  logging: process.env.NODE_ENV === 'development',

  // 迁移相关配置
  migrationsTableName: 'migrations',
  migrationsRun: false, // 不自动运行迁移,通过命令手动控制
});
