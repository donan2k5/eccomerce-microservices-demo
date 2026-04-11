import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitPayments1744300000004 implements MigrationInterface {
  name = 'InitPayments1744300000004';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "payments" (
        "id"        UUID      NOT NULL DEFAULT gen_random_uuid(),
        "orderId"   UUID      NOT NULL,
        "amount"    NUMERIC   NOT NULL DEFAULT 0,
        "status"    VARCHAR   NOT NULL DEFAULT 'PENDING',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_payments_orderId" UNIQUE ("orderId"),
        CONSTRAINT "PK_payments"         PRIMARY KEY ("id")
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
    await queryRunner.query(`DROP TABLE IF EXISTS "payments"`);
  }
}
