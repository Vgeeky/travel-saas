import {
  IsString, IsNumber, IsEnum, IsDateString, IsOptional, IsBoolean, Min
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { FlightClass } from '../flight.entity';

export class CreateFlightDto {
  @ApiProperty() @IsString() flightNumber: string;
  @ApiProperty() @IsString() airline: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() airlineLogo?: string;
  @ApiProperty() @IsString() originCode: string;
  @ApiProperty() @IsString() originCity: string;
  @ApiProperty() @IsString() originAirport: string;
  @ApiProperty() @IsString() originCountry: string;
  @ApiProperty() @IsString() destinationCode: string;
  @ApiProperty() @IsString() destinationCity: string;
  @ApiProperty() @IsString() destinationAirport: string;
  @ApiProperty() @IsString() destinationCountry: string;
  @ApiProperty() @IsDateString() departureTime: string;
  @ApiProperty() @IsDateString() arrivalTime: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() transitCode?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() transitCity?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsNumber() transitDurationMinutes?: number;
  @ApiProperty({ enum: FlightClass }) @IsEnum(FlightClass) class: FlightClass;
  @ApiProperty() @IsNumber() @Min(0) basePrice: number;
  @ApiProperty({ required: false }) @IsOptional() @IsNumber() tax?: number;
  @ApiProperty() @IsNumber() @Min(1) totalSeats: number;
  @ApiProperty() @IsNumber() @Min(0) availableSeats: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() aircraftType?: string;
  @ApiProperty({ required: false }) @IsOptional() amenities?: any;
}
