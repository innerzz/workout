import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePostsTable1763400000000 implements MigrationInterface {
  name = 'CreatePostsTable1763400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "posts" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "authorId" uuid NOT NULL,
        "text" text NOT NULL,
        "attachments" jsonb NOT NULL DEFAULT '[]',
        "latitude" numeric(10,7),
        "longitude" numeric(10,7),
        "likeCount" integer NOT NULL DEFAULT '0',
        "commentCount" integer NOT NULL DEFAULT '0',
        "areaCode" character varying(20),
        "isPublic" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_posts_id" PRIMARY KEY ("id")
      )`,
    );

    // 创建索引
    await queryRunner.query(
      `CREATE INDEX "idx_posts_location" ON "posts" ("latitude", "longitude")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_posts_created_at" ON "posts" ("createdAt")`,
    );

    // 外键约束
    await queryRunner.query(
      `ALTER TABLE "posts"
       ADD CONSTRAINT "FK_posts_author"
       FOREIGN KEY ("authorId")
       REFERENCES "users"("id")
       ON DELETE NO ACTION
       ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "posts" DROP CONSTRAINT "FK_posts_author"`,
    );
    await queryRunner.query(`DROP INDEX "public"."idx_posts_created_at"`);
    await queryRunner.query(`DROP INDEX "public"."idx_posts_location"`);
    await queryRunner.query(`DROP TABLE "posts"`);
  }
}
