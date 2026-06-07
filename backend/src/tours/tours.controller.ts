import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ToursService } from './tours.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { UserRole } from '../users/user.entity';
import { TenantId } from '../common/decorators/tenant.decorator';
import { Tour } from './tour.entity';

@ApiTags('Tours')
@Controller('tours')
export class ToursController {
  constructor(private toursService: ToursService) {}

  @Get()
  async search(@Query() filters: any, @TenantId() tenantId: string) {
    return this.toursService.search(tenantId, filters);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.toursService.findOne(id, tenantId);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TENANT_ADMIN, UserRole.TENANT_STAFF)
  @ApiBearerAuth()
  async create(@Body() dto: Partial<Tour>, @TenantId() tenantId: string) {
    return this.toursService.create(dto, tenantId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TENANT_ADMIN, UserRole.TENANT_STAFF)
  @ApiBearerAuth()
  async update(@Param('id') id: string, @Body() dto: Partial<Tour>, @TenantId() tenantId: string) {
    return this.toursService.update(id, dto, tenantId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TENANT_ADMIN)
  @ApiBearerAuth()
  async delete(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.toursService.delete(id, tenantId);
  }
}
