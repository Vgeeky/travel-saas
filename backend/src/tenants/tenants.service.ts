import {
  Injectable, NotFoundException, ConflictException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant, TenantStatus, TenantPlan } from './tenant.entity';
import { User, UserRole } from '../users/user.entity';
import { CreateTenantDto } from './dto/create-tenant.dto';

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Tenant) private tenantRepo: Repository<Tenant>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async create(dto: CreateTenantDto) {
    // Check slug uniqueness
    const existing = await this.tenantRepo.findOne({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException('Slug already taken');

    const tenant = this.tenantRepo.create({
      ...dto,
      status: TenantStatus.TRIAL,
      plan: TenantPlan.FREE,
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days trial
      settings: {
        currency: 'IDR',
        timezone: 'Asia/Jakarta',
        language: 'id',
        enableFlights: true,
        enableHotels: true,
        enableTours: true,
        markupPercentage: 0,
        ...dto.settings,
      },
    });

    return this.tenantRepo.save(tenant);
  }

  async findAll(page = 1, limit = 20) {
    const [data, total] = await this.tenantRepo.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const tenant = await this.tenantRepo.findOne({ where: { id } });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return tenant;
  }

  async findBySlug(slug: string) {
    return this.tenantRepo.findOne({ where: { slug } });
  }

  async update(id: string, dto: Partial<CreateTenantDto>) {
    const tenant = await this.findOne(id);
    Object.assign(tenant, dto);
    return this.tenantRepo.save(tenant);
  }

  async updateSettings(id: string, settings: any) {
    const tenant = await this.findOne(id);
    tenant.settings = { ...tenant.settings, ...settings };
    return this.tenantRepo.save(tenant);
  }

  async suspend(id: string) {
    const tenant = await this.findOne(id);
    tenant.status = TenantStatus.SUSPENDED;
    return this.tenantRepo.save(tenant);
  }

  async activate(id: string) {
    const tenant = await this.findOne(id);
    tenant.status = TenantStatus.ACTIVE;
    return this.tenantRepo.save(tenant);
  }
}
