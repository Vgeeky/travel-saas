import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from '../../tenants/tenant.entity';

export interface TenantRequest extends Request {
  tenant?: Tenant;
  tenantId?: string;
}

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Tenant)
    private tenantRepo: Repository<Tenant>,
  ) {}

  async use(req: TenantRequest, res: Response, next: NextFunction) {
    // Resolve tenant from: header, subdomain, or query param
    const tenantId = req.headers['x-tenant-id'] as string;
    const tenantSlug =
      req.headers['x-tenant-slug'] as string ||
      this.extractSubdomain(req.hostname);

    if (tenantId) {
      const tenant = await this.tenantRepo.findOne({ where: { id: tenantId } });
      if (tenant) {
        req.tenant = tenant;
        req.tenantId = tenant.id;
      }
    } else if (tenantSlug && tenantSlug !== 'www' && tenantSlug !== 'api') {
      const tenant = await this.tenantRepo.findOne({
        where: { slug: tenantSlug },
      });
      if (tenant) {
        req.tenant = tenant;
        req.tenantId = tenant.id;
      }
    }

    next();
  }

  private extractSubdomain(hostname: string): string | null {
    const parts = hostname.split('.');
    if (parts.length >= 3) return parts[0];
    return null;
  }
}
