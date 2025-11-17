#!/bin/bash

# E2E LBS修复验证脚本
# 用途: 验证LBS搜索功能是否正常工作

echo "================================"
echo "E2E LBS修复验证脚本"
echo "================================"
echo ""

# 设置变量
BASE_URL="http://localhost:3000"
HEALTH_URL="${BASE_URL}/api/v1/health"
SEARCH_URL="${BASE_URL}/api/v1/search/coaches/nearby"
TOKEN="<PUT_YOUR_JWT_TOKEN_HERE>"

# 检查health端点
echo "1. 检查健康状态..."
echo "请求: GET ${HEALTH_URL}"
echo ""

RESPONSE=$(curl -s -X GET "${HEALTH_URL}")
echo "响应: ${RESPONSE}"
echo ""

# 提取mockMode状态
MOCK_MODE=$(echo "${RESPONSE}" | grep -o '"mockMode":[^,]*' | cut -d':' -f2)
echo "✓ MOCK模式状态: ${MOCK_MODE}"
echo ""

# 如果有JWT_TOKEN，测试LBS搜索
if [ "$TOKEN" != "<PUT_YOUR_JWT_TOKEN_HERE>" ]; then
    echo "2. 测试LBS搜索..."
    echo "请求: GET ${SEARCH_URL}?lat=39.9042&lng=116.4074&radius=5"
    echo ""

    SEARCH_RESPONSE=$(curl -s -X GET "${SEARCH_URL}?lat=39.9042&lng=116.4074&radius=5" \
        -H "Authorization: Bearer ${TOKEN}")

    echo "响应: ${SEARCH_RESPONSE}"
    echo ""

    # 提取状态码
    CODE=$(echo "${SEARCH_RESPONSE}" | grep -o '"code":[^,]*' | head -1 | cut -d':' -f2)
    echo "✓ 状态码: ${CODE}"

    if [ "$CODE" = "200" ]; then
        echo "✓ LBS搜索成功!"
    else
        echo "✗ LBS搜索失败，请检查错误信息"
    fi
else
    echo "2. 跳过LBS搜索测试 (请在脚本中设置TOKEN变量)"
fi

echo ""
echo "================================"
echo "验证完成"
echo "================================"
echo ""
echo "注意事项:"
echo "1. 如果health端点返回ES状态为unhealthy但mockMode为true，LBS搜索仍可正常工作"
echo "2. 如果返回400错误，请检查错误码:"
echo "   - ES_CONNECTION_ERROR: ES连接失败，请启用MOCK模式"
echo "   - INVALID_PARAM: 参数格式错误"
echo "3. 如需设置TOKEN，请编辑此脚本并替换 <PUT_YOUR_JWT_TOKEN_HERE>"
echo ""
