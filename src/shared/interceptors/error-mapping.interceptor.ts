// src/shared/interceptors/error-mapping.interceptor.ts

import { Injectable, NestInterceptor, ExecutionContext, CallHandler, HttpException, HttpStatus } from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class ErrorMappingInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        return next.handle().pipe(
            catchError(err => {
                const request = context.switchToHttp().getRequest();
                const traceId = request.headers['x-trace-id'] || `trace_${Date.now()}`;

                const status = err instanceof HttpException
                    ? err.getStatus()
                    : HttpStatus.INTERNAL_SERVER_ERROR;

                const message = err.message || 'Internal Server Error';

                return throwError(() => new HttpException({
                    code: status,
                    message,
                    traceId,
                    timestamp: new Date().toISOString()
                }, status));
            })
        );
    }
}
