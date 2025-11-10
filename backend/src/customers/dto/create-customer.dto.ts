import { IsOptional, IsString } from 'class-validator';

export class CreateCustomerDto {
  @IsString() fullName!: string;
  @IsString() phone!: string;
  @IsOptional() @IsString() email?: string;
}
