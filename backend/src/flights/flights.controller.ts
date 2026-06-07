import {
  Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { FlightsService } from './flights.service';
import { SearchFlightDto } from './dto/search-flight.dto';
import { CreateFlightDto } from './dto/create-flight.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { UserRole } from '../users/user.entity';
import { TenantId } from '../common/decorators/tenant.decorator';

@ApiTags('Flights')
@Controller('flights')
export class FlightsController {
  constructor(private flightsService: FlightsService) {}

  @Get('search')
  @ApiOperation({ summary: 'Search available flights' })
  async search(@Query() dto: SearchFlightDto, @TenantId() tenantId: string) {
    return this.flightsService.search(dto, tenantId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.flightsService.findOne(id, tenantId);
  }

  // Admin routes
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TENANT_ADMIN, UserRole.TENANT_STAFF, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  async create(@Body() dto: CreateFlightDto, @TenantId() tenantId: string) {
    return this.flightsService.create(dto, tenantId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TENANT_ADMIN, UserRole.TENANT_STAFF, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  async update(
    @Param('id') id: string,
    @Body() dto: Partial<CreateFlightDto>,
    @TenantId() tenantId: string,
  ) {
    return this.flightsService.update(id, dto, tenantId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TENANT_ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  async delete(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.flightsService.delete(id, tenantId);
  }
}
