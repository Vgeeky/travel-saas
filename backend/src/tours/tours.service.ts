import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tour, TourType } from './tour.entity';

@Injectable()
export class ToursService {
  constructor(
    @InjectRepository(Tour) private tourRepo: Repository<Tour>,
  ) {}

  async search(tenantId: string, filters: {
    destination?: string; type?: TourType; minDays?: number;
    maxDays?: number; maxPrice?: number; featured?: boolean;
    page?: number; limit?: number;
  }) {
    const { page = 1, limit = 20, destination, type, featured, maxPrice } = filters;
    const query = this.tourRepo.createQueryBuilder('t')
      .where('t.tenantId = :tenantId', { tenantId })
      .andWhere('t.isActive = true');

    if (destination) query.andWhere('t.destination ILIKE :dest', { dest: `%${destination}%` });
    if (type) query.andWhere('t.type = :type', { type });
    if (featured !== undefined) query.andWhere('t.isFeatured = :featured', { featured });
    if (maxPrice) query.andWhere('t.pricePerPerson <= :maxPrice', { maxPrice });

    const [data, total] = await query
      .orderBy('t.isFeatured', 'DESC')
      .addOrderBy('t.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: string, tenantId: string) {
    const tour = await this.tourRepo.findOne({ where: { id, tenantId } });
    if (!tour) throw new NotFoundException('Tour not found');
    return tour;
  }

  async create(dto: Partial<Tour>, tenantId: string) {
    const tour = this.tourRepo.create({ ...dto, tenantId });
    return this.tourRepo.save(tour);
  }

  async update(id: string, dto: Partial<Tour>, tenantId: string) {
    const tour = await this.findOne(id, tenantId);
    Object.assign(tour, dto);
    return this.tourRepo.save(tour);
  }

  async delete(id: string, tenantId: string) {
    const tour = await this.findOne(id, tenantId);
    tour.isActive = false;
    return this.tourRepo.save(tour);
  }
}
