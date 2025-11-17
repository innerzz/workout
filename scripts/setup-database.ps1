# -*- coding: utf-8 -*-
# PostgreSQL Database Setup Script for P0.5

$ErrorActionPreference = "Stop"

# Configuration
$PSQL_PATH = "D:\PostgreSQL\18\bin\psql.exe"
$PG_USER = "postgres"
$DB_NAME = "workout_plan"

function Write-Success {
    param($Message)
    Write-Host "[OK] " -ForegroundColor Green -NoNewline
    Write-Host $Message
}

function Write-ErrorCustom {
    param($Message)
    Write-Host "[ERROR] " -ForegroundColor Red -NoNewline
    Write-Host $Message
}

function Write-Step {
    param($Current, $Total, $Message)
    Write-Host "[Step $Current/$Total] " -ForegroundColor Blue -NoNewline
    Write-Host $Message
}

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  PostgreSQL Database Setup" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check if psql exists
if (-not (Test-Path $PSQL_PATH)) {
    Write-ErrorCustom "PostgreSQL not found: $PSQL_PATH"
    exit 1
}

Write-Success "PostgreSQL found: $PSQL_PATH"
Write-Host ""

# Get password
Write-Host "Enter PostgreSQL password (user: postgres):"
$PG_PASSWORD = Read-Host -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($PG_PASSWORD)
$PG_PASSWORD_PLAIN = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)
$env:PGPASSWORD = $PG_PASSWORD_PLAIN

Write-Host ""

# Step 1: Test connection
Write-Step 1 5 "Testing PostgreSQL connection..."
try {
    $version = & $PSQL_PATH -U $PG_USER -c "SELECT version();" -t 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Connection successful"
    } else {
        throw "Connection failed"
    }
} catch {
    Write-ErrorCustom "Connection failed. Check password and service status."
    Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue
    exit 1
}

# Step 2: Check if database exists
Write-Step 2 5 "Checking database '$DB_NAME'..."
$db_exists = & $PSQL_PATH -U $PG_USER -t -c "SELECT 1 FROM pg_database WHERE datname='$DB_NAME';" 2>&1

if ($db_exists -match "1") {
    Write-Success "Database '$DB_NAME' exists"
    $recreate = Read-Host "Recreate database? (This will DELETE all data) [y/N]"

    if ($recreate -eq 'y') {
        Write-Host "  Dropping existing database..." -ForegroundColor Yellow
        & $PSQL_PATH -U $PG_USER -c "DROP DATABASE IF EXISTS $DB_NAME;" | Out-Null

        Write-Host "  Creating new database..." -ForegroundColor Yellow
        & $PSQL_PATH -U $PG_USER -c "CREATE DATABASE $DB_NAME;" | Out-Null
        Write-Success "Database recreated"
    }
} else {
    Write-Host "  Creating database..." -ForegroundColor Yellow
    & $PSQL_PATH -U $PG_USER -c "CREATE DATABASE $DB_NAME;" | Out-Null

    if ($LASTEXITCODE -eq 0) {
        Write-Success "Database '$DB_NAME' created"
    } else {
        Write-ErrorCustom "Failed to create database"
        Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue
        exit 1
    }
}

# Step 3: Verify database
Write-Step 3 5 "Verifying database connection..."
$test_conn = & $PSQL_PATH -U $PG_USER -d $DB_NAME -c "SELECT current_database();" -t 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Success "Can connect to database '$DB_NAME'"
} else {
    Write-ErrorCustom "Cannot connect to database"
    Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue
    exit 1
}

# Step 4: Check .env file
Write-Step 4 5 "Checking backend configuration..."
$ENV_FILE = "D:\claude project\workoutPlan\backend\.env"

if (Test-Path $ENV_FILE) {
    Copy-Item $ENV_FILE "$ENV_FILE.backup" -Force
    Write-Success ".env file backed up"

    Write-Host ""
    Write-Host "Please verify .env configuration:" -ForegroundColor Yellow
    Write-Host "  DB_HOST=localhost"
    Write-Host "  DB_PORT=5432"
    Write-Host "  DB_USERNAME=postgres"
    Write-Host "  DB_PASSWORD=your_password"
    Write-Host "  DB_DATABASE=workout_plan"
    Write-Host ""
} else {
    Write-ErrorCustom ".env file not found: $ENV_FILE"
}

# Step 5: Run migrations
Write-Step 5 5 "Running database migrations..."
Write-Host ""

$BACKEND_PATH = "D:\claude project\workoutPlan\backend"
Set-Location $BACKEND_PATH

Write-Host "  Current directory: $(Get-Location)" -ForegroundColor Gray
Write-Host "  Executing: npm run migration:run" -ForegroundColor Gray
Write-Host ""

try {
    Write-Host "Pending migrations:" -ForegroundColor Cyan
    npm run migration:show
    Write-Host ""

    $migrate_result = npm run migration:run 2>&1

    if ($LASTEXITCODE -eq 0) {
        Write-Success "Database migration successful!"
        Write-Host ""
        Write-Host $migrate_result -ForegroundColor Gray
    } else {
        Write-ErrorCustom "Migration failed"
        Write-Host $migrate_result -ForegroundColor Red
        Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue
        exit 1
    }
} catch {
    Write-ErrorCustom "Migration error: $_"
    Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue
    exit 1
}

# Complete
Write-Host ""
Write-Host "==========================================" -ForegroundColor Green
Write-Host "  Database Setup Complete!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Database Info:"
Write-Host "  - Name: $DB_NAME"
Write-Host "  - Host: localhost:5432"
Write-Host "  - User: $PG_USER"
Write-Host ""
Write-Host "Verify database structure:"
Write-Host "  psql -U $PG_USER -d $DB_NAME -c `"\d users`""
Write-Host ""
Write-Host "Next step: Start backend service"
Write-Host "  cd backend"
Write-Host "  npm run start:dev"
Write-Host ""

# Clean up
Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue
