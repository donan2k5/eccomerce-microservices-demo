import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitOrders1744300000003 implements MigrationInterface {
  name = 'InitOrders1744300000003';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "orders" (
        "id"        UUID      NOT NULL DEFAULT gen_random_uuid(),
        "userId"    VARCHAR   NOT NULL,
        "items"     JSONB     NOT NULL DEFAULT '[]',
        "total"     NUMERIC   NOT NULL DEFAULT 0,
        "status"    VARCHAR   NOT NULL DEFAULT 'PENDING',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_orders" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "outbox" (
        "id"            UUID      NOT NULL DEFAULT gen_random_uuid(),
        "aggregateType" VARCHAR   NOT NULL,
        "aggregateId"   UUID      NOT NULL,
        "eventId"       UUID      NOT NULL DEFAULT gen_random_uuid(),
        "eventType"     VARCHAR   NOT NULL,
        "payload"       JSONB     NOT NULL,
        "status"        VARCHAR   NOT NULL DEFAULT 'PENDING',
        "attempts"      INTEGER   NOT NULL DEFAULT 0,
        "lastError"     TEXT,
        "createdAt"     TIMESTAMP NOT NULL DEFAULT now(),
        "publishedAt"   TIMESTAMP,
        CONSTRAINT "PK_outbox" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "processed_events" (
        "id"        UUID      NOT NULL DEFAULT gen_random_uuid(),
        "eventId"   UUID      NOT NULL,
        "eventType" VARCHAR   NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_processed_events_eventId" UNIQUE ("eventId"),
        CONSTRAINT "PK_processed_events"         PRIMARY KEY ("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "processed_events"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "outbox"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "orders"`);
  }
}
