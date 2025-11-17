import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { UserService } from '../src/modules/user/user.service';
import { DataSource } from 'typeorm';

/**
 * Script: Set Admin Role for E2E Testing
 *
 * Usage:
 *   npm run ts-node scripts/set-admin-role.ts
 *
 * This script upgrades the test user to admin role.
 */
async function setAdminRole() {
  console.log('🚀 Starting admin role setup...\n');

  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  try {
    // Find the admin test user
    const result = await dataSource.query(
      `SELECT id, phone, nickname, role FROM users WHERE phone = $1`,
      ['13900139001'],
    );

    if (result.length === 0) {
      console.error('❌ User not found with phone: 13900139001');
      console.log('   Please create the user first using:');
      console.log('   POST /api/v1/auth/register');
      process.exit(1);
    }

    const user = result[0];
    console.log('📋 Found user:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Phone: ${user.phone}`);
    console.log(`   Nickname: ${user.nickname}`);
    console.log(`   Current Role: ${user.role}\n`);

    if (user.role === 'admin') {
      console.log('✅ User is already an admin. No changes needed.');
      await app.close();
      process.exit(0);
    }

    // Update role to admin
    await dataSource.query(
      `UPDATE users SET role = $1 WHERE id = $2`,
      ['admin', user.id],
    );

    console.log('✅ Successfully upgraded user to admin role!\n');

    // Verify the change
    const updated = await dataSource.query(
      `SELECT id, phone, nickname, role FROM users WHERE id = $1`,
      [user.id],
    );

    console.log('📋 Updated user:');
    console.log(`   ID: ${updated[0].id}`);
    console.log(`   Phone: ${updated[0].phone}`);
    console.log(`   Nickname: ${updated[0].nickname}`);
    console.log(`   New Role: ${updated[0].role}\n`);

    console.log('🎉 Admin setup complete!');
    console.log('   You can now proceed with E2E testing.');
    console.log('   See: E2E-M1-M3-TEST-REPORT.md\n');
  } catch (error) {
    console.error('❌ Error setting admin role:', error.message);
    process.exit(1);
  } finally {
    await app.close();
  }
}

setAdminRole();
