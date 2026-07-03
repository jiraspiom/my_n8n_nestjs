// src/shared/middlewares/logging.middleware.ts

import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction) {
        const start = Date.now();
        const { method, originalUrl } = req;
        const traceId = req.headers['x-trace-id'] || `trace_${Date.now()}`;

        // Garante que o header x-trace-id está presente no request
        req.headers['x-trace-id'] = traceId;

        res.on('finish', () => {
            const duration = Date.now() - start;
            console.log(`[HTTP] ${method} ${originalUrl} - Status: ${res.statusCode} | duration: ${duration}ms | traceId: ${traceId}`);
        });

        next();
    }
}
