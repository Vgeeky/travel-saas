import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Hotel } from './hotel.entity';

@Injectable()
export class HotelsService {
  constructor(
    @InjectRepository(Hotel) private hotelRepo: Repository<Hotel>,
  ) {}

  async search(tenantId: string, filters: {
    city?: string; country?: string; checkIn?: string;
    checkOut?: string; guests?: number; minPrice?: number;
    maxPrice?: number; stars?: number; page?: number; limit?: number;
  }) {
    const { page = 1, limit = 20, city, country, stars } = filters;
    const query = this.hotelRepo.createQueryBuilder('h')
      .where('h.tenantId = :tenantId', { tenantId })
      .andWhere('h.isActive = true');

    if (city) query.andWhere('h.city ILIKE :city', { city: `%${city}%` });
    if (country) query.andWhere('h.country ILIKE :country', { country: `%${country}%` });
    if (stars) query.andWhere('h.starRating >= :stars', { stars });

    const [data, total] = await query
      .orderBy('h.reviewScore', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: string, tenantId: string) {
    const hotel = await this.hotelRepo.findOne({ where: { id, tenantId } });
    if (!hotel) throw new NotFoundException('Hotel not found');
    return hotel;
  }

  async create(dto: Partial<Hotel>, tenantId: string) {
    const hotel = this.hotelRepo.create({ ...dto, tenantId });
    return this.hotelRepo.save(hotel);
  }

  async update(id: string, dto: Partial<Hotel>, tenantId: string) {
    const hotel = await this.findOne(id, tenantId);
    Object.assign(hotel, dto);
    return this.hotelRepo.save(hotel);
  }

  async delete(id: string, tenantId: string) {
    const hotel = await this.findOne(id, tenantId);
    hotel.isActive = false;
    return this.hotelRepo.save(hotel);
  }
}
