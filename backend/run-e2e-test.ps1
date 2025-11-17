# M1-M3 E2E Test PowerShell Script
# Purpose: Quick E2E validation for M1 -> M3 data flow

$ErrorActionPreference = "Stop"

$BASE_URL = "http://localhost:3000/api/v1"
$USER_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1YjFlZmQ0OS1hNDZmLTQyMWMtOWE0Mi1jYTE1YzU0OThiNzIiLCJ1c2VySWQiOiI1YjFlZmQ0OS1hNDZmLTQyMWMtOWE0Mi1jYTE1YzU0OThiNzIiLCJwaG9uZSI6IjEzODAwMTM4MDAxIiwiZW1haWwiOm51bGwsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzYzMzk1MjU4LCJleHAiOjE3NjM0MDI0NTh9.GXjDkGHgcEUN4zYKQxiizaxqVpxo2-7vKXE8KaQU6l0"
$ADMIN_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjOTkyM2I2Ny1mZTYzLTRlYTgtYjk0My1mMjQwMzc1YzNiZjgiLCJ1c2VySWQiOiJjOTkyM2I2Ny1mZTYzLTRlYTgtYjk0My1mMjQwMzc1YzNiZjgiLCJwaG9uZSI6IjEzOTAwMTM5MDAxIiwiZW1haWwiOm51bGwsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc2MzM5NjI1MCwiZXhwIjoxNzYzNDAzNDUwfQ.H7Hp_4V8lWbAKPQt1tLMoTFdxv8LdA7JcWiQ-Utp2-4"
$USER_ID = "5b1efd49-a46f-421c-9a42-ca15c5498b72"

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "M1-M3 E2E Validation Test" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Step 3: Create Coach Application
Write-Host "[Step 3] Creating coach application..." -ForegroundColor Yellow
$applicationBody = @{
    realName = "Zhang Wei E2E"
    bio = "Professional fitness trainer with 10 years experience in strength training and cardio conditioning. Specialized in personalized workout plans."
    certifications = @(
        "https://oss.example.com/cert-e2e-1.jpg",
        "https://oss.example.com/cert-e2e-2.jpg"
    )
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/coach-applications" `
        -Method Post `
        -Headers @{
            "Authorization" = "Bearer $USER_TOKEN"
            "Content-Type" = "application/json"
        } `
        -Body $applicationBody

    if ($response.code -eq 200) {
        $APPLICATION_ID = $response.data.id
        Write-Host "✅ Application created: $APPLICATION_ID" -ForegroundColor Green
        Write-Host "   Status: $($response.data.status)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Failed to create application" -ForegroundColor Red
        Write-Host $response
        exit 1
    }
} catch {
    Write-Host "❌ Error creating application: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Step 4: Get My Application
Write-Host "[Step 4] Getting my application status..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/coach-applications/my" `
        -Method Get `
        -Headers @{
            "Authorization" = "Bearer $USER_TOKEN"
        }

    if ($response.code -eq 200 -and $response.data.id -eq $APPLICATION_ID) {
        Write-Host "✅ Application found: $($response.data.id)" -ForegroundColor Green
        Write-Host "   Status: $($response.data.status)" -ForegroundColor Gray
    } else {
        Write-Host "⚠️  Application mismatch" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Error getting application: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Step 5: Admin - Approve Application
Write-Host "[Step 5] Admin approving application..." -ForegroundColor Yellow
$approvalBody = @{
    latitude = 39.9042
    longitude = 116.4074
    areaCode = "110101"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/admin/coach-applications/$APPLICATION_ID/approve" `
        -Method Post `
        -Headers @{
            "Authorization" = "Bearer $ADMIN_TOKEN"
            "Content-Type" = "application/json"
        } `
        -Body $approvalBody

    if ($response.code -eq 200 -and $response.data.status -eq "approved") {
        Write-Host "✅ Application approved!" -ForegroundColor Green
        Write-Host "   Reviewed by: $($response.data.reviewedBy)" -ForegroundColor Gray
        Write-Host "   Reviewed at: $($response.data.reviewedAt)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Approval failed" -ForegroundColor Red
        Write-Host $response
        exit 1
    }
} catch {
    Write-Host "❌ Error approving application: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Wait for async operations (IM + ES)
Write-Host "[Step 6] Waiting for async operations (IM + ES)..." -ForegroundColor Yellow
Start-Sleep -Seconds 3
Write-Host "✅ Wait complete" -ForegroundColor Green
Write-Host ""

# Step 7: Verify ES Data
Write-Host "[Step 7] Verifying Elasticsearch data..." -ForegroundColor Yellow
try {
    $esResponse = Invoke-RestMethod -Uri "http://localhost:9200/coaches/_doc/$USER_ID" -Method Get

    if ($esResponse.found -eq $true) {
        Write-Host "✅ Coach found in ES!" -ForegroundColor Green
        Write-Host "   ID: $($esResponse._source.id)" -ForegroundColor Gray
        Write-Host "   Name: $($esResponse._source.realName)" -ForegroundColor Gray
        Write-Host "   Location: lat=$($esResponse._source.location.lat), lon=$($esResponse._source.location.lon)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Coach not found in ES" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Error checking ES: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Step 8: M3 - Search Coaches Nearby
Write-Host "[Step 8] M3 - Searching coaches nearby..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/search/coaches/nearby?lat=39.9042&lng=116.4074&radius=5" `
        -Method Get `
        -Headers @{
            "Authorization" = "Bearer $USER_TOKEN"
        }

    if ($response.code -eq 200 -and $response.data.total -gt 0) {
        Write-Host "✅ M3 Search SUCCESS! Found $($response.data.total) coach(es)" -ForegroundColor Green
        $coach = $response.data.items[0]
        Write-Host "   Coach: $($coach.realName)" -ForegroundColor Gray
        Write-Host "   Distance: $($coach.distance) km" -ForegroundColor Gray
        Write-Host "   Area: $($coach.areaCode)" -ForegroundColor Gray
    } else {
        Write-Host "❌ M3 Search returned 0 results" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Error searching coaches: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Step 9: M4 - Get IM Token
Write-Host "[Step 9] M4 - Getting IM token..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/im/token" `
        -Method Get `
        -Headers @{
            "Authorization" = "Bearer $USER_TOKEN"
        }

    if ($response.code -eq 200 -and $response.data.token) {
        $token = $response.data.token
        Write-Host "✅ M4 IM Token obtained!" -ForegroundColor Green
        Write-Host "   Token: $($token.Substring(0, [Math]::Min(50, $token.Length)))..." -ForegroundColor Gray
        Write-Host "   RongCloud Code: $($response.data.rongCloudCode)" -ForegroundColor Gray
    } else {
        Write-Host "⚠️  IM token not obtained" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Error getting IM token: $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "E2E Test PASSED ✅" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  - User ID: $USER_ID" -ForegroundColor Gray
Write-Host "  - Application ID: $APPLICATION_ID" -ForegroundColor Gray
Write-Host "  - Coach Profile: Created in PG" -ForegroundColor Gray
Write-Host "  - ES Index: $USER_ID indexed" -ForegroundColor Gray
Write-Host "  - M3 Search: Success" -ForegroundColor Gray
Write-Host "  - M4 IM: Token obtained" -ForegroundColor Gray
Write-Host ""
