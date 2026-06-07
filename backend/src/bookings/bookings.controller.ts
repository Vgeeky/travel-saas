import {
  Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { UserRole } from '../users/user.entity';
import { TenantId } from '../common/decorators/tenant.decorator';
import { BookingStatus, BookingType } from './booking.entity';

@ApiTags('Bookings')
@Controller('bookings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a booking' })
  async create(
    @Body() dto: CreateBookingDto,
    @Request() req,
    @TenantId() tenantId: string,
  ) {
    return this.bookingsService.create(dto, req.user.id, tenantId);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.TENANT_ADMIN, UserRole.TENANT_STAFF, UserRole.SUPER_ADMIN)
  async findAll(
    @TenantId() tenantId: string,
    @Query('status') status?: BookingStatus,
    @Query('type') type?: BookingType,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.bookingsService.findAll(tenantId, { status, type, page, limit });
  }

  @Get('my-bookings')
  async myBookings(@Request() req, @TenantId() tenantId: string) {
    return this.bookingsService.findByUser(req.user.id, tenantId);
  }

  @Get('stats')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TENANT_ADMIN, UserRole.SUPER_ADMIN)
  async getStats(@TenantId() tenantId: string) {
    return this.bookingsService.getDashboardStats(tenantId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.bookingsService.findOne(id, tenantId);
  }

  @Put(':id/confirm')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TENANT_ADMIN, UserRole.TENANT_STAFF, UserRole.SUPER_ADMIN)
  async confirm(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.bookingsService.confirm(id, tenantId);
  }

  @Put(':id/cancel')
  async cancel(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @TenantId() tenantId: string,
  ) {
    return this.bookingsService.cancel(id, tenantId, reason);
  }
}
