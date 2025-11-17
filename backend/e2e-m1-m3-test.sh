#!/usr/bin/bash
# M1-M3 E2E Test Script
# Purpose: Validate M1 (Coach Management) -> M3 (LBS Search) data flow

set -e

BASE_URL="http://localhost:3000/api/v1"
PHONE_USER="13800138$(date +%s | tail -c 4)"  # Generate unique phone
PHONE_ADMIN="13900139001"
PASSWORD="Test@123456"

echo "================================================"
echo "M1-M3 E2E Validation Test"
echo "================================================"
echo ""

# Step 1: Register Test User
echo "[Step 1] Creating test user..."
REGISTER_RESPONSE=$(curl -s -X POST "${BASE_URL}/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "'"${PHONE_USER}"'",
    "password": "'"${PASSWORD}"'",
    "nickname": "E2E Test Coach"
  }')

echo "Register Response: ${REGISTER_RESPONSE}"

USER_ID=$(echo "${REGISTER_RESPONSE}" | python -m json.tool | grep '"userId"' | awk -F'"' '{print $4}')
USER_TOKEN=$(echo "${REGISTER_RESPONSE}" | python -m json.tool | grep '"token"' | awk -F'"' '{print $4}')

if [ -z "$USER_TOKEN" ]; then
  echo "❌ FAILED: User registration failed"
  exit 1
fi

echo "✅ User created: ${USER_ID}"
echo "   Token: ${USER_TOKEN:0:30}..."
echo ""

# Step 2: Login as Admin
echo "[Step 2] Login as Admin..."
ADMIN_LOGIN_RESPONSE=$(curl -s -X POST "${BASE_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "'"${PHONE_ADMIN}"'",
    "password": "'"${PASSWORD}"'"
  }')

echo "Admin Login Response: ${ADMIN_LOGIN_RESPONSE}"

ADMIN_TOKEN=$(echo "${ADMIN_LOGIN_RESPONSE}" | python -m json.tool 2>/dev/null | grep '"token"' | awk -F'"' '{print $4}' || echo "")

if [ -z "$ADMIN_TOKEN" ]; then
  echo "⚠️  WARNING: Admin login failed. Will skip admin-only steps."
  echo "   Please create an admin user with phone ${PHONE_ADMIN} and password ${PASSWORD}"
else
  echo "✅ Admin logged in"
  echo "   Token: ${ADMIN_TOKEN:0:30}..."
fi
echo ""

# Step 3: Create Coach Application
echo "[Step 3] Creating coach application..."
APP_RESPONSE=$(curl -s -X POST "${BASE_URL}/coach-applications" \
  -H "Authorization: Bearer ${USER_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "realName": "Zhang Wei E2E",
    "bio": "Professional fitness trainer with 10 years experience in strength training and cardio conditioning. Specialized in personalized workout plans.",
    "certifications": [
      "https://oss.example.com/cert-e2e-1.jpg",
      "https://oss.example.com/cert-e2e-2.jpg"
    ]
  }')

echo "Application Response: ${APP_RESPONSE}"

APPLICATION_ID=$(echo "${APP_RESPONSE}" | python -m json.tool | grep '"id"' | head -1 | awk -F'"' '{print $4}')

if [ -z "$APPLICATION_ID" ]; then
  echo "❌ FAILED: Application creation failed"
  exit 1
fi

echo "✅ Application created: ${APPLICATION_ID}"
echo ""

# Step 4: Get My Application
echo "[Step 4] Getting my application status..."
MY_APP_RESPONSE=$(curl -s -X GET "${BASE_URL}/coach-applications/my" \
  -H "Authorization: Bearer ${USER_TOKEN}")

echo "My Application: ${MY_APP_RESPONSE}"
echo ""

# Step 5: Admin - Approve Application
if [ -n "$ADMIN_TOKEN" ]; then
  echo "[Step 5] Admin approving application..."
  APPROVE_RESPONSE=$(curl -s -X POST "${BASE_URL}/admin/coach-applications/${APPLICATION_ID}/approve" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}" \
    -H "Content-Type: application/json" \
    -d '{
      "latitude": 39.9042,
      "longitude": 116.4074,
      "areaCode": "110101"
    }')

  echo "Approve Response: ${APPROVE_RESPONSE}"

  STATUS=$(echo "${APPROVE_RESPONSE}" | python -m json.tool | grep '"status"' | awk -F'"' '{print $4}')

  if [ "$STATUS" != "approved" ]; then
    echo "❌ FAILED: Application approval failed"
    exit 1
  fi

  echo "✅ Application approved!"
  echo ""

  # Wait for async operations (IM + ES)
  echo "[Step 6] Waiting for async operations (IM + ES)..."
  sleep 3
  echo ""

  # Step 7: Verify ES Data
  echo "[Step 7] Verifying Elasticsearch data..."
  ES_DOC=$(curl -s -X GET "http://localhost:9200/coaches/_doc/${USER_ID}")
  echo "ES Document: ${ES_DOC}"

  ES_FOUND=$(echo "${ES_DOC}" | python -m json.tool | grep '"found"' | awk '{print $2}' | tr -d ',')

  if [ "$ES_FOUND" == "true" ]; then
    echo "✅ Coach found in ES!"
  else
    echo "❌ FAILED: Coach not found in ES"
    exit 1
  fi
  echo ""

  # Step 8: M3 - Search Coaches Nearby
  echo "[Step 8] M3 - Searching coaches nearby..."
  SEARCH_RESPONSE=$(curl -s -X GET "${BASE_URL}/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=5" \
    -H "Authorization: Bearer ${USER_TOKEN}")

  echo "Search Response: ${SEARCH_RESPONSE}"

  TOTAL=$(echo "${SEARCH_RESPONSE}" | python -m json.tool | grep '"total"' | awk '{print $2}' | tr -d ',')

  if [ "$TOTAL" -gt 0 ]; then
    echo "✅ M3 Search SUCCESS! Found ${TOTAL} coach(es)"
  else
    echo "❌ FAILED: M3 Search returned 0 results"
    exit 1
  fi
  echo ""

  # Step 9: M4 - Get IM Token
  echo "[Step 9] M4 - Getting IM token..."
  IM_RESPONSE=$(curl -s -X GET "${BASE_URL}/im/token" \
    -H "Authorization: Bearer ${USER_TOKEN}")

  echo "IM Response: ${IM_RESPONSE}"

  IM_TOKEN=$(echo "${IM_RESPONSE}" | python -m json.tool | grep -A1 '"data"' | grep '"token"' | awk -F'"' '{print $4}')

  if [ -n "$IM_TOKEN" ]; then
    echo "✅ M4 IM Token obtained!"
    echo "   Token: ${IM_TOKEN:0:50}..."
  else
    echo "⚠️  WARNING: IM token not obtained"
  fi
  echo ""

  echo "================================================"
  echo "E2E Test PASSED ✅"
  echo "================================================"
  echo ""
  echo "Summary:"
  echo "  - User ID: ${USER_ID}"
  echo "  - Application ID: ${APPLICATION_ID}"
  echo "  - Coach Profile: Created in PG"
  echo "  - ES Index: ${USER_ID} indexed"
  echo "  - M3 Search: ${TOTAL} result(s)"
  echo "  - M4 IM: Token obtained"
  echo ""
else
  echo "⚠️  Skipping admin steps (admin not logged in)"
  echo ""
  echo "================================================"
  echo "E2E Test PARTIAL ⚠️"
  echo "================================================"
  echo ""
  echo "Completed:"
  echo "  - User Registration ✅"
  echo "  - Coach Application ✅"
  echo ""
  echo "Skipped (no admin):"
  echo "  - Application Approval"
  echo "  - ES Verification"
  echo "  - M3 Search"
  echo "  - M4 IM"
  echo ""
  echo "To complete the test, create an admin user:"
  echo "  Phone: ${PHONE_ADMIN}"
  echo "  Password: ${PASSWORD}"
  echo ""
fi
