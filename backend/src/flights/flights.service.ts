import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, ILike, MoreThan } from 'typeorm';
import { Flight, FlightStatus } from './flight.entity';
import { SearchFlightDto } from './dto/search-flight.dto';
import { CreateFlightDto } from './dto/create-flight.dto';

@Injectable()
export class FlightsService {
  constructor(
    @InjectRepository(Flight) private flightRepo: Repository<Flight>,
  ) {}

  async search(dto: SearchFlightDto, tenantId: string) {
    const query = this.flightRepo.createQueryBuilder('flight')
      .where('flight.tenantId = :tenantId', { tenantId })
      .andWhere('flight.status = :status', { status: FlightStatus.ACTIVE })
      .andWhere('flight.availableSeats >= :passengers', {
        passengers: dto.passengers || 1,
      });

    if (dto.origin) {
      query.andWhere(
        '(UPPER(flight.originCode) = :origin OR UPPER(flight.originCity) ILIKE :originLike)',
        { origin: dto.origin.toUpperCase(), originLike: `%${dto.origin}%` },
      );
    }

    if (dto.destination) {
      query.andWhere(
        '(UPPER(flight.destinationCode) = :dest OR UPPER(flight.destinationCity) ILIKE :destLike)',
        { dest: dto.destination.toUpperCase(), destLike: `%${dto.destination}%` },
      );
    }

    if (dto.departureDate) {
      const date = new Date(dto.departureDate);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      query.andWhere('flight.departureTime BETWEEN :start AND :end', {
        start: date,
        end: nextDay,
      });
    }

    if (dto.class) {
      query.andWhere('flight.class = :class', { class: dto.class });
    }

    if (dto.maxPrice) {
      query.andWhere('flight.basePrice <= :maxPrice', { maxPrice: dto.maxPrice });
    }

    query.orderBy('flight.departureTime', 'ASC');

    const [data, total] = await query
      .skip((dto.page - 1) * dto.limit)
      .take(dto.limit)
      .getManyAndCount();

    return { data, total, page: dto.page, limit: dto.limit };
  }

  async findOne(id: string, tenantId: string) {
    const flight = await this.flightRepo.findOne({ where: { id, tenantId } });
    if (!flight) throw new NotFoundException('Flight not found');
    return flight;
  }

  async create(dto: CreateFlightDto, tenantId: string) {
    const flight = this.flightRepo.create({ ...dto, tenantId });
    return this.flightRepo.save(flight);
  }

  async update(id: string, dto: Partial<CreateFlightDto>, tenantId: string) {
    const flight = await this.findOne(id, tenantId);
    Object.assign(flight, dto);
    return this.flightRepo.save(flight);
  }

  async delete(id: string, tenantId: string) {
    const flight = await this.findOne(id, tenantId);
    return this.flightRepo.remove(flight);
  }

  async decreaseAvailableSeats(id: string, seats: number) {
    await this.flightRepo.decrement({ id }, 'availableSeats', seats);
  }

  async increaseAvailableSeats(id: string, seats: number) {
    await this.flightRepo.increment({ id }, 'availableSeats', seats);
  }
}
