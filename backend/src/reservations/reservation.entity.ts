import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Index } from 'typeorm';
import { Table } from '../tables/table.entity';
import { Customer } from '../customers/customer.entity';

@Entity('reservations')
export class Reservation {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Table, t => t.reservations, { eager: true })
  table!: Table;

  @ManyToOne(() => Customer, c => c.reservations, { eager: true })
  customer!: Customer;

  @Column()
  partySize!: number;

  @Column({ type: 'timestamptz' })
  startAt!: Date;

  @Column({ type: 'timestamptz' })
  endAt!: Date;

  @Column({ default: 'CREATED' })
  status!: 'CREATED' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

  @Index()
  @Column({ type: 'date' })
  day!: string;
}
