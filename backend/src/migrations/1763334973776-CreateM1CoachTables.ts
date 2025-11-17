import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateM1CoachTables1763334973776 implements MigrationInterface {
    name = 'CreateM1CoachTables1763334973776'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."coach_applications_status_enum" AS ENUM('pending', 'approved', 'rejected')`);
        await queryRunner.query(`CREATE TABLE "coach_applications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "real_name" character varying(50) NOT NULL, "bio" text NOT NULL, "certifications" jsonb, "status" "public"."coach_applications_status_enum" NOT NULL DEFAULT 'pending', "reject_reason" text, "reviewed_by" uuid, "reviewed_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_a98d7f1617234389bda5972b4b6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" ADD "real_name" character varying(50) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" ADD "bio" text NOT NULL`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" ADD "latitude" numeric(10,7)`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" ADD "longitude" numeric(10,7)`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" DROP COLUMN "certifications"`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" ADD "certifications" jsonb`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" DROP COLUMN "specialties"`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" ADD "specialties" jsonb`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" DROP COLUMN "photos"`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" ADD "photos" jsonb`);
        await queryRunner.query(`ALTER TABLE "coach_applications" ADD CONSTRAINT "FK_1987e444ae8e0db117a9d6f12ba" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "coach_applications" DROP CONSTRAINT "FK_1987e444ae8e0db117a9d6f12ba"`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" DROP COLUMN "photos"`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" ADD "photos" json`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" DROP COLUMN "specialties"`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" ADD "specialties" json`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" DROP COLUMN "certifications"`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" ADD "certifications" json`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" DROP COLUMN "longitude"`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" DROP COLUMN "latitude"`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" DROP COLUMN "bio"`);
        await queryRunner.query(`ALTER TABLE "coach_profiles" DROP COLUMN "real_name"`);
        await queryRunner.query(`DROP TABLE "coach_applications"`);
        await queryRunner.query(`DROP TYPE "public"."coach_applications_status_enum"`);
    }

}
