import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migration: Set admin role for test user
 * Purpose: Upgrade specific user to admin role for E2E testing
 *
 * This is a one-time migration for development/testing purposes.
 * In production, admin users should be created through a secure process.
 */
export class SetAdminRole1763395800000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Update user role to admin for E2E testing
    await queryRunner.query(`
      UPDATE users
      SET role = 'admin'
      WHERE phone = '13900139001'
        AND role = 'user';
    `);

    console.log('✅ Admin role granted to user: 13900139001');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Rollback: revert admin to user
    await queryRunner.query(`
      UPDATE users
      SET role = 'user'
      WHERE phone = '13900139001'
        AND role = 'admin';
    `);

    console.log('⏮️  Admin role revoked from user: 13900139001');
  }
}
