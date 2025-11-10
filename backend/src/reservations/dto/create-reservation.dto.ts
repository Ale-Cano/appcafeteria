import { IsInt, IsDateString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateReservationDto {
  @Type(() => Number)
  @IsInt()
  tableId!: number;

  @Type(() => Number)
  @IsInt()
  customerId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  partySize!: number;
  @IsDateString() startAt!: string; // ISO
  @IsDateString() endAt!: string;   // ISO
}
