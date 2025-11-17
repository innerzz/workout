import { DataSource } from 'typeorm';
import { ConfigModule } from '@nestjs/config';

ConfigModule.forRoot({
  envFilePath: '.env',
});

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'workout_plan',
});

async function recreatePostsTable() {
  await AppDataSource.initialize();

  const queryRunner = AppDataSource.createQueryRunner();

  try {
    console.log('Dropping old posts table...');
    await queryRunner.query(`DROP TABLE IF EXISTS "posts" CASCADE;`);
    console.log('✅ Old posts table dropped');

    console.log('\n✅ Now please run: npm run migration:run');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await queryRunner.release();
    await AppDataSource.destroy();
  }
}

recreatePostsTable();
