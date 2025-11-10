import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1710000000000 implements MigrationInterface {
  name = 'Init1710000000000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "tables" (
        "id" SERIAL PRIMARY KEY,
        "number" integer UNIQUE NOT NULL,
        "capacity" integer NOT NULL,
        "location" varchar
      );
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "customers" (
        "id" SERIAL PRIMARY KEY,
        "fullName" varchar NOT NULL,
        "phone" varchar UNIQUE NOT NULL,
        "email" varchar
      );
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "reservations" (
        "id" SERIAL PRIMARY KEY,
        "partySize" integer NOT NULL,
        "startAt" timestamptz NOT NULL,
        "endAt" timestamptz NOT NULL,
        "status" varchar NOT NULL DEFAULT 'CREATED',
        "day" date NOT NULL,
        "tableId" integer REFERENCES "tables"("id") ON DELETE NO ACTION,
        "customerId" integer REFERENCES "customers"("id") ON DELETE NO ACTION
      );
    `);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS btree_gist;`);
    await queryRunner.query(`
      ALTER TABLE "reservations"
      ADD COLUMN reserved TSTZRANGE GENERATED ALWAYS AS (tstzrange("startAt","endAt",'[]')) STORED;
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_reservations_day ON "reservations"("day");
    `);
    await queryRunner.query(`
      ALTER TABLE "reservations"
      ADD CONSTRAINT reservations_no_overlap
      EXCLUDE USING GIST (
        "tableId" WITH =,
        reserved WITH &&
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "reservations" DROP CONSTRAINT IF EXISTS reservations_no_overlap;`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_reservations_day;`);
    await queryRunner.query(`ALTER TABLE "reservations" DROP COLUMN IF EXISTS reserved;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "reservations";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "customers";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "tables";`);
  }
}
