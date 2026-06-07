import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { HotelsService } from './hotels.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { UserRole } from '../users/user.entity';
import { TenantId } from '../common/decorators/tenant.decorator';
import { Hotel } from './hotel.entity';

@ApiTags('Hotels')
@Controller('hotels')
export class HotelsController {
  constructor(private hotelsService: HotelsService) {}

  @Get('search')
  async search(@Query() filters: any, @TenantId() tenantId: string) {
    return this.hotelsService.search(tenantId, filters);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.hotelsService.findOne(id, tenantId);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TENANT_ADMIN, UserRole.TENANT_STAFF)
  @ApiBearerAuth()
  async create(@Body() dto: Partial<Hotel>, @TenantId() tenantId: string) {
    return this.hotelsService.create(dto, tenantId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TENANT_ADMIN, UserRole.TENANT_STAFF)
  @ApiBearerAuth()
  async update(@Param('id') id: string, @Body() dto: Partial<Hotel>, @TenantId() tenantId: string) {
    return this.hotelsService.update(id, dto, tenantId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TENANT_ADMIN)
  @ApiBearerAuth()
  async delete(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.hotelsService.delete(id, tenantId);
  }
}
