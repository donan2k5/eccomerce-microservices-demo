import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitProducts1744300000001 implements MigrationInterface {
  name = 'InitProducts1744300000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "products" (
        "id"          UUID      NOT NULL DEFAULT gen_random_uuid(),
        "name"        VARCHAR   NOT NULL,
        "description" TEXT      NOT NULL,
        "price"       NUMERIC   NOT NULL,
        "imageUrl"    VARCHAR   NOT NULL DEFAULT '',
        "createdAt"   TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_products" PRIMARY KEY ("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "products"`);
  }
}
