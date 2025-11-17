-- 健身APP数据库初始化脚本

-- 创建数据库扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 创建索引以提高查询性能
-- 注意: 实际的表和索引将由 TypeORM 自动创建

-- 创建全文搜索配置
CREATE TEXT SEARCH CONFIGURATION chinese_zh (COPY = simple);

-- 设置数据库编码
ALTER DATABASE workout_plan SET timezone TO 'Asia/Shanghai';

COMMENT ON DATABASE workout_plan IS '健身APP数据库';
