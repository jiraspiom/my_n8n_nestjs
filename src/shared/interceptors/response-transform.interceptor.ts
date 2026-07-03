// src/shared/interceptors/response-transform.interceptor.ts

import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
    data: T;
    traceId: string;
    timestamp: string;
}

@Injectable()
export class ResponseTransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
    intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
        const request = context.switchToHttp().getRequest();
        const traceId = request.headers['x-trace-id'] || `trace_${Date.now()}`;

        return next.handle().pipe(
            map(data => ({
                data,
                traceId,
                timestamp: new Date().toISOString()
            }))
        );
    }
}
