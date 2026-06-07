import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, OneToMany
} from 'typeorm';
import { User } from '../users/user.entity';
import { Flight } from '../flights/flight.entity';
import { Hotel } from '../hotels/hotel.entity';
import { Tour } from '../tours/tour.entity';
import { Booking } from '../bookings/booking.entity';

export enum TenantStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  TRIAL = 'trial',
}

export enum TenantPlan {
  FREE = 'free',
  STARTER = 'starter',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise',
}

@Entity('tenants')
export class Tenant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  slug: string; // used as subdomain: slug.travel-app.com

  @Column()
  name: string;

  @Column({ nullable: true })
  logo: string;

  @Column({ nullable: true })
  favicon: string;

  @Column({ nullable: true })
  primaryColor: string;

  @Column({ nullable: true })
  secondaryColor: string;

  @Column({ nullable: true })
  domain: string; // custom domain

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  address: string;

  @Column({ type: 'enum', enum: TenantStatus, default: TenantStatus.TRIAL })
  status: TenantStatus;

  @Column({ type: 'enum', enum: TenantPlan, default: TenantPlan.FREE })
  plan: TenantPlan;

  @Column({ type: 'jsonb', default: {} })
  settings: {
    currency?: string;
    timezone?: string;
    language?: string;
    enableFlights?: boolean;
    enableHotels?: boolean;
    enableTours?: boolean;
    enablePayment?: boolean;
    stripeAccountId?: string;
    markupPercentage?: number;
  };

  @Column({ nullable: true })
  stripeCustomerId: string;

  @Column({ nullable: true })
  trialEndsAt: Date;

  @OneToMany(() => User, (user) => user.tenant)
  users: User[];

  @OneToMany(() => Flight, (flight) => flight.tenant)
  flights: Flight[];

  @OneToMany(() => Hotel, (hotel) => hotel.tenant)
  hotels: Hotel[];

  @OneToMany(() => Tour, (tour) => tour.tenant)
  tours: Tour[];

  @OneToMany(() => Booking, (booking) => booking.tenant)
  bookings: Booking[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
