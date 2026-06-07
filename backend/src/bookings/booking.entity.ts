import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, ManyToOne, JoinColumn
} from 'typeorm';
import { Tenant } from '../tenants/tenant.entity';
import { User } from '../users/user.entity';

export enum BookingType {
  FLIGHT = 'flight',
  HOTEL = 'hotel',
  TOUR = 'tour',
}

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PAID = 'paid',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
  COMPLETED = 'completed',
}

export enum PaymentStatus {
  UNPAID = 'unpaid',
  PARTIAL = 'partial',
  PAID = 'paid',
  REFUNDED = 'refunded',
}

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  bookingCode: string; // e.g. TRV-20240115-001

  @Column()
  tenantId: string;

  @ManyToOne(() => Tenant, (t) => t.bookings)
  @JoinColumn({ name: 'tenantId' })
  tenant: Tenant;

  @Column()
  userId: string;

  @ManyToOne(() => User, (u) => u.bookings)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'enum', enum: BookingType })
  type: BookingType;

  @Column({ nullable: true })
  flightId: string;

  @Column({ nullable: true })
  hotelId: string;

  @Column({ nullable: true })
  tourId: string;

  @Column({ type: 'jsonb', default: {} })
  details: {
    // Flight
    passengers?: {
      firstName: string;
      lastName: string;
      idNumber: string;
      birthDate: string;
      type: 'adult' | 'child' | 'infant';
    }[];
    seatNumbers?: string[];
    // Hotel
    checkIn?: string;
    checkOut?: string;
    rooms?: number;
    roomType?: string;
    guests?: number;
    // Tour
    departureDate?: string;
    persons?: number;
    specialRequests?: string;
  };

  // Contact info
  @Column()
  contactName: string;

  @Column()
  contactEmail: string;

  @Column()
  contactPhone: string;

  // Pricing
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  tax: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @Column({ type: 'varchar', length: 3, default: 'IDR' })
  currency: string;

  // Status
  @Column({ type: 'enum', enum: BookingStatus, default: BookingStatus.PENDING })
  status: BookingStatus;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.UNPAID })
  paymentStatus: PaymentStatus;

  // Payment
  @Column({ nullable: true })
  paymentMethod: string;

  @Column({ nullable: true })
  paymentReference: string;

  @Column({ nullable: true })
  paidAt: Date;

  @Column({ nullable: true })
  cancelledAt: Date;

  @Column({ nullable: true })
  cancellationReason: string;

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
