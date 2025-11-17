# 数据库迁移指南

## 概述

本目录包含 TypeORM 数据库迁移文件,用于版本化管理数据库结构变更。

## P0.5 迁移: RefactorToAreaCode

**文件**: `1700000000000-RefactorToAreaCode.ts`

**变更内容**:
1. **users 表**:
   - 移除字段: `city`, `province`, `country`
   - 新增字段: `area_code` (VARCHAR(6)) - GB/T 2260 行政区划代码
   - 新增字段: `real_name` (VARCHAR(50)) - 真实姓名
   - 新增字段: `gender` (ENUM) - 性别 (male/female/other)
   - 新增索引: `IDX_users_area_code`

2. **coach_profiles 表**:
   - 移除字段: `city`, `province`
   - 新增字段: `area_code` (VARCHAR(6))
   - 新增索引: `IDX_coach_profiles_area_code`

## 执行迁移

### 前置条件

确保 `package.json` 中已配置迁移脚本:

```json
{
  "scripts": {
    "migration:generate": "typeorm migration:generate -d src/config/typeorm.config.ts",
    "migration:run": "typeorm migration:run -d src/config/typeorm.config.ts",
    "migration:revert": "typeorm migration:revert -d src/config/typeorm.config.ts",
    "migration:show": "typeorm migration:show -d src/config/typeorm.config.ts"
  }
}
```

### 配置 TypeORM CLI

创建 `src/config/typeorm.config.ts` (用于 CLI):

```typescript
import { DataSource } from 'typeorm';
import { config } from 'dotenv';

config(); // 加载 .env

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'workout_plan',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],
  synchronize: false, // 生产环境必须为 false
  logging: true,
});
```

### 执行步骤

#### 1. 查看待执行的迁移

```bash
npm run migration:show
```

#### 2. 执行迁移 (UP)

```bash
npm run migration:run
```

**执行后效果**:
- `users` 和 `coach_profiles` 表结构更新
- 旧数据保持完整 (如果有数据迁移逻辑)
- 在 `migrations` 表中记录迁移版本

#### 3. 回滚迁移 (DOWN) - 仅在出现问题时使用

```bash
npm run migration:revert
```

**注意**: 回滚会恢复旧的表结构,但可能导致数据丢失。

## 数据迁移注意事项

### 方式一: 迁移时手动映射 (推荐用于少量数据)

编辑 `1700000000000-RefactorToAreaCode.ts` 的 `up()` 方法,添加数据转换逻辑:

```typescript
// 示例: 将旧的 city/province 映射到 area_code
await queryRunner.query(`
  UPDATE users SET area_code = '110100' WHERE city = '北京市' AND province = '北京市';
  UPDATE users SET area_code = '310100' WHERE city = '上海市' AND province = '上海市';
  -- ... 更多映射
`);
```

### 方式二: 应用层渐进式迁移 (推荐用于生产环境)

1. **第一阶段**: 添加新字段,保留旧字段
   ```sql
   ALTER TABLE users ADD COLUMN area_code VARCHAR(6);
   -- 不删除 city, province, country
   ```

2. **第二阶段**: 应用层双写
   ```typescript
   // 更新用户时,同时写入旧字段和新字段
   user.city = '北京市';
   user.areaCode = '110100';
   ```

3. **第三阶段**: 后台脚本批量迁移存量数据

4. **第四阶段**: 应用层切换到只读新字段

5. **第五阶段**: 删除旧字段
   ```sql
   ALTER TABLE users DROP COLUMN city;
   ```

## 生产环境最佳实践

### ⚠️ 警告

1. **备份数据库**: 执行任何迁移前,必须先备份数据库
   ```bash
   pg_dump -U postgres workout_plan > backup_$(date +%Y%m%d_%H%M%S).sql
   ```

2. **测试环境验证**: 先在测试环境完整执行一遍

3. **维护窗口**: 选择业务低峰期执行

4. **监控**: 迁移后监控应用日志,确认无异常

### 推荐流程

```bash
# 1. 备份数据库
pg_dump -U postgres workout_plan > backup.sql

# 2. 查看待执行迁移
npm run migration:show

# 3. 执行迁移
npm run migration:run

# 4. 验证
psql -U postgres -d workout_plan -c "\d users"
psql -U postgres -d workout_plan -c "\d coach_profiles"

# 5. 重启应用
pm2 restart workout-api
```

## 常见问题

### Q1: 迁移执行失败怎么办?

**A**:
1. 检查错误日志,定位问题
2. 如果是语法错误,修复后重新生成迁移文件
3. 如果已部分执行,手动回滚 (`migration:revert`) 或手动清理数据库

### Q2: 如何跳过某个迁移?

**A**: 手动在 `migrations` 表中插入记录:
```sql
INSERT INTO migrations (timestamp, name) VALUES (1700000000000, 'RefactorToAreaCode1700000000000');
```

### Q3: synchronize: true 与迁移的关系?

**A**:
- `synchronize: true`: TypeORM 自动同步 Entity 到数据库 (仅开发环境)
- 迁移文件: 生产环境必须使用迁移,禁止 synchronize

### Q4: 旧数据如何映射到 areaCode?

**A**:
1. 如果数据量小,直接在迁移脚本中硬编码映射
2. 如果数据量大,编写独立的数据迁移脚本,使用行政区划API进行转换

## 附录: GB/T 2260 区划代码示例

| 区域 | area_code |
|------|-----------|
| 北京市东城区 | 110101 |
| 北京市西城区 | 110102 |
| 上海市黄浦区 | 310101 |
| 广州市天河区 | 440106 |
| 深圳市南山区 | 440305 |

完整代码表请参考: http://www.mca.gov.cn/article/sj/xzqh/
