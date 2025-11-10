import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation } from './reservation.entity';
import { Table } from '../tables/table.entity';
import { Customer } from '../customers/customer.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation) private readonly repo: Repository<Reservation>,
    @InjectRepository(Table) private readonly tableRepo: Repository<Table>,
    @InjectRepository(Customer) private readonly customerRepo: Repository<Customer>,
  ) {}

  private getTZ() {
    return process.env.TIMEZONE || 'UTC';
  }

  private toDayString(d: Date) {
    const tz = this.getTZ();
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return fmt.format(d); // YYYY-MM-DD
  }

  private inBusinessHours(startAt: Date, endAt: Date) {
    const [openH, openM] = (process.env.BUSINESS_OPEN || '12:00').split(':').map(Number);
    const [closeH, closeM] = (process.env.BUSINESS_CLOSE || '22:00').split(':').map(Number);
    const s = new Date(startAt); const e = new Date(endAt);
    if (s >= e) return false;
    const open = new Date(s); open.setHours(openH, openM, 0, 0);
    const close = new Date(s); close.setHours(closeH, closeM, 0, 0);
    return s >= open && e <= close;
  }

  async create(dto: CreateReservationDto) {
    const table = await this.tableRepo.findOneByOrFail({ id: dto.tableId });
    if (dto.partySize > table.capacity) {
      throw new BadRequestException('Capacidad de mesa insuficiente');
    }
    const customer = await this.customerRepo.findOneByOrFail({ id: dto.customerId });
    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);
    if (!this.inBusinessHours(startAt, endAt)) {
      throw new BadRequestException('Fuera de horario laboral');
    }

    const entity = this.repo.create({
      table, customer,
      partySize: dto.partySize,
      startAt, endAt,
      day: this.toDayString(startAt),
      status: 'CREATED'
    });

    try {
      return await this.repo.save(entity);
    } catch (e:any) {
      if (e.message?.includes('reservations_no_overlap')) {
        throw new BadRequestException('La mesa ya está reservada en ese horario');
      }
      throw e;
    }
  }

  async today() {
    const today = this.toDayString(new Date());
    const tz = this.getTZ();
    return this.repo.createQueryBuilder('r')
      .leftJoinAndSelect('r.table','t')
      .leftJoinAndSelect('r.customer','c')
      .where(`to_char(r."startAt" AT TIME ZONE '${tz}', 'YYYY-MM-DD') = :today`, { today })
      .orderBy('r."startAt"','ASC')
      .getMany();
  }

  async availability(dateISO: string, startISO: string, endISO: string, partySize: number) {
    const day = dateISO.slice(0,10);
    const startAt = new Date(startISO);
    const endAt = new Date(endISO);
    const tables = await this.tableRepo.find();
    const reservations = await this.repo.createQueryBuilder('r')
      .leftJoinAndSelect('r.table','t')
      .andWhere('r.status IN (:...active)', { active: ['CREATED','CONFIRMED'] })
      .andWhere(`tstzrange(r."startAt", r."endAt", '[]') && tstzrange(:s, :e, '[]')`, { s: startAt, e: endAt })
      .getMany();

    const busyIds = new Set(reservations.map(r => r.table.id));
    return tables
      .filter(t => t.capacity >= partySize)
      .map(t => ({ table: t, available: !busyIds.has(t.id) }));
  }

  async update(id: number, dto: UpdateReservationDto) {
    const r = await this.repo.findOne({ where: { id }, relations: ['table', 'customer'] });
    if (!r) throw new BadRequestException('Reserva no encontrada');

    if (dto.partySize !== undefined) {
      if (dto.partySize < 1) throw new BadRequestException('partySize inválido');
      if (dto.partySize > r.table.capacity) throw new BadRequestException('Capacidad de mesa insuficiente');
      r.partySize = dto.partySize;
    }
    if (dto.startAt || dto.endAt) {
      const startAt = new Date(dto.startAt ?? r.startAt);
      const endAt = new Date(dto.endAt ?? r.endAt);
      if (!this.inBusinessHours(startAt, endAt)) {
        throw new BadRequestException('Fuera de horario laboral');
      }
      r.startAt = startAt; r.endAt = endAt; r.day = this.toDayString(startAt);
    }
    if (dto.status) {
      r.status = dto.status;
    }

    try {
      return await this.repo.save(r);
    } catch (e:any) {
      if (e.message?.includes('reservations_no_overlap')) {
        throw new BadRequestException('La mesa ya está reservada en ese horario');
      }
      throw e;
    }
  }

  async setStatus(id: number, status: 'CONFIRMED'|'CANCELLED'|'COMPLETED') {
    return this.update(id, { status });
  }
}
