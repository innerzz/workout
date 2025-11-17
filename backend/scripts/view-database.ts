import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';

/**
 * Script: View Database Tables
 *
 * Usage:
 *   npm run script:view-db
 *
 * This script displays data from key tables.
 */
async function viewDatabase() {
  console.log('🔍 Viewing Database Tables...\n');

  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  try {
    // View Users
    console.log('📋 USERS Table');
    console.log('═══════════════════════════════════════════════════════════════');
    const users = await dataSource.query(`
      SELECT
        id,
        phone,
        nickname,
        role,
        status,
        created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT 10
    `);

    if (users.length === 0) {
      console.log('  (No users found)');
    } else {
      users.forEach((user, index) => {
        console.log(`${index + 1}. ${user.nickname || 'N/A'} (${user.phone})`);
        console.log(`   ID: ${user.id}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Status: ${user.status}`);
        console.log(`   Created: ${user.created_at}`);
        console.log('');
      });
    }

    console.log('\n📋 COACH_APPLICATIONS Table');
    console.log('═══════════════════════════════════════════════════════════════');
    const applications = await dataSource.query(`
      SELECT
        ca.id,
        ca.user_id,
        ca.real_name,
        ca.status,
        ca.reviewed_by,
        ca.reviewed_at,
        ca.created_at,
        u.phone as user_phone
      FROM coach_applications ca
      LEFT JOIN users u ON ca.user_id = u.id
      ORDER BY ca.created_at DESC
      LIMIT 10
    `);

    if (applications.length === 0) {
      console.log('  (No applications found)');
    } else {
      applications.forEach((app, index) => {
        console.log(`${index + 1}. ${app.real_name} (${app.user_phone})`);
        console.log(`   Application ID: ${app.id}`);
        console.log(`   User ID: ${app.user_id}`);
        console.log(`   Status: ${app.status}`);
        if (app.reviewed_by) {
          console.log(`   Reviewed by: ${app.reviewed_by}`);
          console.log(`   Reviewed at: ${app.reviewed_at}`);
        }
        console.log(`   Created: ${app.created_at}`);
        console.log('');
      });
    }

    console.log('\n📋 COACH_PROFILES Table');
    console.log('═══════════════════════════════════════════════════════════════');
    const profiles = await dataSource.query(`
      SELECT
        cp.id,
        cp.user_id,
        cp.real_name,
        cp.latitude,
        cp.longitude,
        cp.area_code,
        cp.is_verified,
        cp.average_rating,
        cp.total_reviews,
        u.phone as user_phone
      FROM coach_profiles cp
      LEFT JOIN users u ON cp.user_id = u.id
      ORDER BY cp.created_at DESC
      LIMIT 10
    `);

    if (profiles.length === 0) {
      console.log('  (No profiles found)');
    } else {
      profiles.forEach((profile, index) => {
        console.log(`${index + 1}. ${profile.real_name} (${profile.user_phone})`);
        console.log(`   Profile ID: ${profile.id}`);
        console.log(`   User ID: ${profile.user_id}`);
        console.log(`   Location: ${profile.latitude}, ${profile.longitude}`);
        console.log(`   Area Code: ${profile.area_code}`);
        console.log(`   Verified: ${profile.is_verified}`);
        console.log(`   Rating: ${profile.average_rating} (${profile.total_reviews} reviews)`);
        console.log('');
      });
    }

    console.log('\n📊 Summary');
    console.log('═══════════════════════════════════════════════════════════════');

    const summary = await dataSource.query(`
      SELECT
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM users WHERE role = 'admin') as admin_users,
        (SELECT COUNT(*) FROM users WHERE role = 'coach') as coach_users,
        (SELECT COUNT(*) FROM coach_applications) as total_applications,
        (SELECT COUNT(*) FROM coach_applications WHERE status = 'pending') as pending_applications,
        (SELECT COUNT(*) FROM coach_applications WHERE status = 'approved') as approved_applications,
        (SELECT COUNT(*) FROM coach_profiles) as total_profiles
    `);

    const stats = summary[0];
    console.log(`Total Users: ${stats.total_users}`);
    console.log(`  - Admin: ${stats.admin_users}`);
    console.log(`  - Coach: ${stats.coach_users}`);
    console.log(`  - Regular: ${stats.total_users - stats.admin_users - stats.coach_users}`);
    console.log('');
    console.log(`Coach Applications: ${stats.total_applications}`);
    console.log(`  - Pending: ${stats.pending_applications}`);
    console.log(`  - Approved: ${stats.approved_applications}`);
    console.log('');
    console.log(`Coach Profiles: ${stats.total_profiles}`);
    console.log('');

  } catch (error) {
    console.error('❌ Error viewing database:', error.message);
    process.exit(1);
  } finally {
    await app.close();
  }
}

viewDatabase();
