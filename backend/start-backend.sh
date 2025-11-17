#!/bin/bash

# 健身APP后端启动脚本
# 用途: 快速启动后端服务并验证状态

echo "================================"
echo "健身APP后端启动脚本"
echo "================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js 未安装${NC}"
    exit 1
fi

# 检查npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm 未安装${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js 和 npm 已安装${NC}"
echo ""

# 进入backend目录
cd backend

# 检查.env文件
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env 文件不存在，请检查配置${NC}"
    exit 1
fi

echo -e "${GREEN}✅ .env 文件存在${NC}"

# 显示关键配置
echo ""
echo "当前配置:"
echo "--------------------------------"
grep -E "MOCK_LBS_SEARCH|ES_HOST|DB_HOST|REDIS_HOST" .env | while read line; do
    echo "  $line"
done
echo "--------------------------------"
echo ""

# 检查依赖
echo "1. 检查依赖包..."
if [ ! -d node_modules ]; then
    echo -e "${YELLOW}⚠️  依赖包未安装，正在安装...${NC}"
    npm install
    echo ""
fi

echo -e "${GREEN}✅ 依赖包检查完成${NC}"
echo ""

# 编译检查
echo "2. 检查编译状态..."
npm run build 2>&1 | tail -5
if [ ${PIPESTATUS[0]} -ne 0 ]; then
    echo -e "${RED}❌ 编译失败，请检查代码${NC}"
    exit 1
fi
echo -e "${GREEN}✅ 编译成功${NC}"
echo ""

# 启动服务
echo "3. 启动服务..."
echo -e "${YELLOW}ℹ️  服务将在 http://localhost:3000 启动${NC}"
echo -e "${YELLOW}ℹ️  API文档: http://localhost:3000/api-docs${NC}"
echo -e "${YELLOW}ℹ️  健康检查: http://localhost:3000/api/v1/health${NC}"
echo ""
echo "等待服务启动..."
echo ""

# 启动开发服务器
npm run start:dev
