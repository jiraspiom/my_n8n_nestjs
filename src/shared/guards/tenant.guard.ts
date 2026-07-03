// src/shared/guards/tenant.guard.ts

import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';

@Injectable()
export class TenantGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        const tenantId = request.headers['x-tenant-id'] || request.query['tenantId'];

        if (!tenantId) {
            throw new BadRequestException('Multi-tenant isolation requires a matching "X-Tenant-Id" header or "tenantId" query parameter.');
        }

        // Attach tenantId to the request context
        request.tenantId = tenantId;
        return true;
    }
}
