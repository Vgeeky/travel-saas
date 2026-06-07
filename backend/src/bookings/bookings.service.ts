import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus, BookingType, PaymentStatus } from './booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { FlightsService } from '../flights/flights.service';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking) private bookingRepo: Repository<Booking>,
    private flightsService: FlightsService,
  ) {}

  private generateBookingCode(): string {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `TRV-${dateStr}-${random}`;
  }

  async create(dto: CreateBookingDto, userId: string, tenantId: string) {
    // Validate product availability
    if (dto.type === BookingType.FLIGHT && dto.flightId) {
      const flight = await this.flightsService.findOne(dto.flightId, tenantId);
      const passengers = dto.details?.passengers?.length || 1;
      if (flight.availableSeats < passengers) {
        throw new BadRequestException('Not enough available seats');
      }
    }

    const booking = this.bookingRepo.create({
      ...dto,
      userId,
      tenantId,
      bookingCode: this.generateBookingCode(),
      status: BookingStatus.PENDING,
      paymentStatus: PaymentStatus.UNPAID,
    });

    const saved = await this.bookingRepo.save(booking);

    // Decrease available seats
    if (dto.type === BookingType.FLIGHT && dto.flightId) {
      const seats = dto.details?.passengers?.length || 1;
      await this.flightsService.decreaseAvailableSeats(dto.flightId, seats);
    }

    return saved;
  }

  async findAll(tenantId: string, filters: {
    status?: BookingStatus;
    type?: BookingType;
    userId?: string;
    page?: number;
    limit?: number;
  }) {
    const { page = 1, limit = 20, ...where } = filters;
    const [data, total] = await this.bookingRepo.findAndCount({
      where: { tenantId, ...where },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit };
  }

  async findOne(id: string, tenantId: string) {
    const booking = await this.bookingRepo.findOne({
      where: { id, tenantId },
      relations: ['user', 'tenant'],
    });
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }

  async findByUser(userId: string, tenantId: string) {
    return this.bookingRepo.find({
      where: { userId, tenantId },
      order: { createdAt: 'DESC' },
    });
  }

  async confirm(id: string, tenantId: string) {
    const booking = await this.findOne(id, tenantId);
    booking.status = BookingStatus.CONFIRMED;
    return this.bookingRepo.save(booking);
  }

  async markPaid(id: string, tenantId: string, paymentRef: string, method: string) {
    const booking = await this.findOne(id, tenantId);
    booking.status = BookingStatus.PAID;
    booking.paymentStatus = PaymentStatus.PAID;
    booking.paymentReference = paymentRef;
    booking.paymentMethod = method;
    booking.paidAt = new Date();
    return this.bookingRepo.save(booking);
  }

  async cancel(id: string, tenantId: string, reason: string) {
    const booking = await this.findOne(id, tenantId);
    booking.status = BookingStatus.CANCELLED;
    booking.cancelledAt = new Date();
    booking.cancellationReason = reason;

    // Restore seats
    if (booking.type === BookingType.FLIGHT && booking.flightId) {
      const seats = booking.details?.passengers?.length || 1;
      await this.flightsService.increaseAvailableSeats(booking.flightId, seats);
    }

    return this.bookingRepo.save(booking);
  }

  async getDashboardStats(tenantId: string) {
    const [total, confirmed, pending, cancelled, revenue] = await Promise.all([
      this.bookingRepo.count({ where: { tenantId } }),
      this.bookingRepo.count({ where: { tenantId, status: BookingStatus.PAID } }),
      this.bookingRepo.count({ where: { tenantId, status: BookingStatus.PENDING } }),
      this.bookingRepo.count({ where: { tenantId, status: BookingStatus.CANCELLED } }),
      this.bookingRepo
        .createQueryBuilder('b')
        .select('SUM(b.total)', 'sum')
        .where('b.tenantId = :tenantId', { tenantId })
        .andWhere('b.paymentStatus = :status', { status: PaymentStatus.PAID })
        .getRawOne(),
    ]);

    return {
      totalBookings: total,
      confirmedBookings: confirmed,
      pendingBookings: pending,
      cancelledBookings: cancelled,
      totalRevenue: parseFloat(revenue?.sum || '0'),
    };
  }
}
