import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, ManyToOne, JoinColumn
} from 'typeorm';
import { Tenant } from '../tenants/tenant.entity';

export enum FlightClass {
  ECONOMY = 'economy',
  BUSINESS = 'business',
  FIRST = 'first',
}

export enum FlightStatus {
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

@Entity('flights')
export class Flight {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.flights)
  @JoinColumn({ name: 'tenantId' })
  tenant: Tenant;

  @Column()
  flightNumber: string;

  @Column()
  airline: string;

  @Column({ nullable: true })
  airlineLogo: string;

  // Origin
  @Column()
  originCode: string; // IATA code e.g. CGK

  @Column()
  originCity: string;

  @Column()
  originAirport: string;

  @Column()
  originCountry: string;

  // Destination
  @Column()
  destinationCode: string;

  @Column()
  destinationCity: string;

  @Column()
  destinationAirport: string;

  @Column()
  destinationCountry: string;

  @Column({ type: 'timestamp' })
  departureTime: Date;

  @Column({ type: 'timestamp' })
  arrivalTime: Date;

  @Column({ nullable: true })
  transitCode: string;

  @Column({ nullable: true })
  transitCity: string;

  @Column({ default: 0 })
  transitDurationMinutes: number;

  @Column({ type: 'enum', enum: FlightClass, default: FlightClass.ECONOMY })
  class: FlightClass;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  basePrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  tax: number;

  @Column()
  totalSeats: number;

  @Column()
  availableSeats: number;

  @Column({ type: 'enum', enum: FlightStatus, default: FlightStatus.ACTIVE })
  status: FlightStatus;

  @Column({ type: 'jsonb', default: {} })
  amenities: {
    baggage?: string;
    meal?: string;
    wifi?: boolean;
    entertainment?: boolean;
    usb?: boolean;
  };

  @Column({ nullable: true })
  aircraftType: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
