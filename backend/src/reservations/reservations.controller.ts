import { Controller, Get, Post, Body, Query, Patch, Param } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';

@Controller('reservations')
export class ReservationsController {
  constructor(private readonly service: ReservationsService) {}

  @Post()
  create(@Body() dto: CreateReservationDto) {
    return this.service.create(dto);
  }

  @Get('today')
  today() {
    return this.service.today();
  }

  @Get('availability')
  availability(
    @Query('date') date: string,
    @Query('start') start: string,
    @Query('end') end: string,
    @Query('partySize') partySize: string,
  ) {
    return this.service.availability(date, start, end, Number(partySize));
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateReservationDto,
  ) {
    return this.service.update(Number(id), dto);
  }

  @Post(':id/confirm')
  confirm(@Param('id') id: string) {
    return this.service.setStatus(Number(id), 'CONFIRMED');
  }

  @Post(':id/cancel')
  cancel(@Param('id') id: string) {
    return this.service.setStatus(Number(id), 'CANCELLED');
  }

  @Post(':id/complete')
  complete(@Param('id') id: string) {
    return this.service.setStatus(Number(id), 'COMPLETED');
  }
}
