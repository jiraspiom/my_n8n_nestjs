// src/shared/middlewares/tenant.middleware.ts

import { Injectable, NestMiddleware, BadRequestException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction) {
        const tenantId = req.headers['x-tenant-id'];

        // Permite requisições para o dashboard estático / webbuilder passarem sem tenant se forem GET estáticos
        if (req.method === 'GET' && (req.path.startsWith('/dashboard') || req.path.includes('.'))) {
            return next();
        }

        if (!tenantId) {
            throw new BadRequestException('Missing mandatory "x-tenant-id" header.');
        }

        next();
    }
}
