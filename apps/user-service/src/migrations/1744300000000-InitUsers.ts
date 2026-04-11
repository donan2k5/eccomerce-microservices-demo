import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitUsers1744300000000 implements MigrationInterface {
  name = 'InitUsers1744300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id"           UUID         NOT NULL DEFAULT gen_random_uuid(),
        "email"        VARCHAR      NOT NULL,
        "passwordHash" VARCHAR      NOT NULL,
        "name"         VARCHAR      NOT NULL,
        "createdAt"    TIMESTAMP    NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_users_email" UNIQUE ("email"),
        CONSTRAINT "PK_users"       PRIMARY KEY ("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
  }
}
