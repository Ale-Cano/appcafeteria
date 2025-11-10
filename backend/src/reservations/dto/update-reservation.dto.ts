import { IsDateString, IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateReservationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  partySize?: number;

  @IsOptional()
  @IsDateString()
  startAt?: string;

  @IsOptional()
  @IsDateString()
  endAt?: string;

  @IsOptional()
  @IsEnum(['CREATED','CONFIRMED','CANCELLED','COMPLETED'] as const)
  status?: 'CREATED' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
}
