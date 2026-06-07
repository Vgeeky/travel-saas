import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, ManyToOne, JoinColumn, OneToMany
} from 'typeorm';
import { Tenant } from '../tenants/tenant.entity';

@Entity('hotels')
export class Hotel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  tenantId: string;

  @ManyToOne(() => Tenant, (t) => t.hotels)
  @JoinColumn({ name: 'tenantId' })
  tenant: Tenant;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column()
  city: string;

  @Column()
  country: string;

  @Column({ nullable: true })
  address: string;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  longitude: number;

  @Column({ type: 'int', default: 3 })
  starRating: number;

  @Column({ type: 'decimal', precision: 3, scale: 1, default: 0 })
  reviewScore: number;

  @Column({ default: 0 })
  reviewCount: number;

  @Column({ type: 'simple-array', nullable: true })
  images: string[];

  @Column({ nullable: true })
  thumbnail: string;

  @Column({ type: 'jsonb', default: [] })
  amenities: string[];

  @Column({ type: 'jsonb', default: [] })
  rooms: {
    type: string;
    description: string;
    basePrice: number;
    maxOccupancy: number;
    availableRooms: number;
    images: string[];
    amenities: string[];
  }[];

  @Column({ nullable: true })
  checkInTime: string;

  @Column({ nullable: true })
  checkOutTime: string;

  @Column({ type: 'jsonb', default: {} })
  policies: {
    cancellation?: string;
    children?: string;
    pets?: string;
  };

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
