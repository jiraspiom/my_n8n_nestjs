// src/modules/observability/observability.controller.ts

import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ObservabilityService } from './observability.service';
import { TenantGuard } from '../../shared/guards/tenant.guard';

@Controller('executions')
@UseGuards(TenantGuard)
export class ObservabilityController {
    constructor(private readonly observabilityService: ObservabilityService) { }

    @Get(':id/logs')
    getLogs(@Param('id') id: string) {
        return this.observabilityService.getLogs(id);
    }

    @Get(':id/events')
    getEvents(@Param('id') id: string) {
        return this.observabilityService.getEvents(id);
    }

    @Get(':id/traces')
    getTraces(@Param('id') id: string) {
        return this.observabilityService.getTraces(id);
    }
}
