import { MigrationInterface, QueryRunner } from "typeorm";

export class ReservationsConstraintActiveOnly1710000000001 implements MigrationInterface {
  name = 'ReservationsConstraintActiveOnly1710000000001'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "reservations" DROP CONSTRAINT IF EXISTS reservations_no_overlap;
    `);
    await queryRunner.query(`
      ALTER TABLE "reservations"
      ADD CONSTRAINT reservations_no_overlap
      EXCLUDE USING GIST (
        "tableId" WITH =,
        reserved WITH &&
      ) WHERE (status IN ('CREATED','CONFIRMED'));
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "reservations" DROP CONSTRAINT IF EXISTS reservations_no_overlap;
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
}

