import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Reservation } from '../reservations/reservation.entity';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  fullName!: string;

  @Column({ unique: true })
  phone!: string;

  @Column({ nullable: true })
  email?: string;

  @OneToMany(() => Reservation, r => r.customer)
  reservations?: Reservation[];
}
