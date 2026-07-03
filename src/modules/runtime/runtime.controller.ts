// src/modules/runtime/runtime.controller.ts

import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { RuntimeService } from './runtime.service';
import { TenantGuard } from '../../shared/guards/tenant.guard';

@Controller('runtime')
@UseGuards(TenantGuard)
export class RuntimeController {
    constructor(private readonly runtimeService: RuntimeService) { }

    @Get('status')
    getStatus() {
        return this.runtimeService.getStatus();
    }

    @Post('start')
    start() {
        return this.runtimeService.start();
    }

    @Post('stop')
    stop() {
        return this.runtimeService.stop();
    }
}
