import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import * as path from 'path';
// Carga primero .env y luego .env.local (override) para ejecutar con npm run dev
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '.env.local'), override: true });
import { Table } from './tables/table.entity';
import { Customer } from './customers/customer.entity';
import { Reservation } from './reservations/reservation.entity';
import { Init1710000000000 } from './migrations/1710000000000-init';
import { ReservationsConstraintActiveOnly1710000000001 } from './migrations/1710000000001-reservations-constraint-active-only';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  entities: [Table, Customer, Reservation],
  migrations: [Init1710000000000, ReservationsConstraintActiveOnly1710000000001],
});
