import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, ManyToOne, JoinColumn
} from 'typeorm';
import { Tenant } from '../tenants/tenant.entity';

export enum TourType {
  DOMESTIC = 'domestic',
  INTERNATIONAL = 'international',
  ADVENTURE = 'adventure',
  CULTURAL = 'cultural',
  BEACH = 'beach',
  CITY = 'city',
}

@Entity('tours')
export class Tour {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  tenantId: string;

  @ManyToOne(() => Tenant, (t) => t.tours)
  @JoinColumn({ name: 'tenantId' })
  tenant: Tenant;

  @Column()
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ nullable: true })
  shortDescription: string;

  @Column({ type: 'enum', enum: TourType, default: TourType.DOMESTIC })
  type: TourType;

  @Column()
  destination: string;

  @Column()
  country: string;

  @Column()
  durationDays: number;

  @Column()
  durationNights: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  pricePerPerson: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  priceChild: number;

  @Column({ default: 1 })
  minPersons: number;

  @Column({ default: 99 })
  maxPersons: number;

  @Column({ default: 99 })
  availableSlots: number;

  @Column({ type: 'simple-array', nullable: true })
  images: string[];

  @Column({ nullable: true })
  thumbnail: string;

  @Column({ type: 'jsonb', default: [] })
  itinerary: {
    day: number;
    title: string;
    description: string;
    meals: string[];
    accommodation: string;
  }[];

  @Column({ type: 'jsonb', default: [] })
  includes: string[];

  @Column({ type: 'jsonb', default: [] })
  excludes: string[];

  @Column({ type: 'jsonb', default: [] })
  departureDates: string[];

  @Column({ nullable: true })
  meetingPoint: string;

  @Column({ nullable: true })
  difficulty: string; // easy, moderate, challenging

  @Column({ type: 'jsonb', default: [] })
  tags: string[];

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isFeatured: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
