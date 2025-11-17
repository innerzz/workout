import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';

/**
 * Script: Create E2E Test Users
 *
 * Usage:
 *   npm run script:create-test-users
 *
 * This script creates two test users for E2E testing.
 */
async function createTestUsers() {
  console.log('🔧 Creating E2E Test Users...\n');

  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  try {
    // Step 1: Delete existing test users
    console.log('📋 Step 1: Deleting existing test users...');
    await dataSource.query(`
      DELETE FROM users WHERE phone IN ('13800138001', '13900139001')
    `);
    console.log('✅ Existing test users deleted\n');

    // Step 2: Create regular user
    console.log('📋 Step 2: Creating regular user (13800138001)...');
    const bcrypt = require('bcrypt');
    const hashedPassword = await bcrypt.hash('password123', 10);

    const regularUser = await dataSource.query(`
      INSERT INTO users (phone, password, nickname, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, phone, nickname, role
    `, ['13800138001', hashedPassword, 'E2E Test User', 'user']);

    console.log('✅ Regular user created:');
    console.log(`   ID: ${regularUser[0].id}`);
    console.log(`   Phone: ${regularUser[0].phone}`);
    console.log(`   Nickname: ${regularUser[0].nickname}`);
    console.log(`   Role: ${regularUser[0].role}\n`);

    // Step 3: Create admin user
    console.log('📋 Step 3: Creating admin user (13900139001)...');
    const adminUser = await dataSource.query(`
      INSERT INTO users (phone, password, nickname, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, phone, nickname, role
    `, ['13900139001', hashedPassword, 'E2E Admin User', 'admin']);

    console.log('✅ Admin user created:');
    console.log(`   ID: ${adminUser[0].id}`);
    console.log(`   Phone: ${adminUser[0].phone}`);
    console.log(`   Nickname: ${adminUser[0].nickname}`);
    console.log(`   Role: ${adminUser[0].role}\n`);

    console.log('🎉 Test users created successfully!');
    console.log('\n📝 Credentials:');
    console.log('   Phone: 13800138001 (regular user)');
    console.log('   Phone: 13900139001 (admin user)');
    console.log('   Password: password123');

  } catch (error) {
    console.error('❌ Error creating test users:', error.message);
    process.exit(1);
  } finally {
    await app.close();
  }
}

createTestUsers();
