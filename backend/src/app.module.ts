import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Table } from './tables/table.entity';
import { Customer } from './customers/customer.entity';
import { Reservation } from './reservations/reservation.entity';
import { TablesModule } from './tables/tables.module';
import { CustomersModule } from './customers/customers.module';
import { ReservationsModule } from './reservations/reservations.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env.local', '.env'] }),
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'postgres',
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        username: process.env.DB_USER,
        password: process.env.DB_PASS,
        database: process.env.DB_NAME,
        entities: [Table, Customer, Reservation],
        synchronize: process.env.DB_SYNC === 'true' ? true : false,
        migrations: ['dist/migrations/*.js'],
        migrationsRun: false
      })
    }),
    TablesModule,
    CustomersModule,
    ReservationsModule,
  ],
})
export class AppModule {}
