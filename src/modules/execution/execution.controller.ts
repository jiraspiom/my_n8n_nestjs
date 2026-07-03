// src/modules/execution/execution.controller.ts

import { Controller, Post, Get, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ExecutionService } from './execution.service';
import { TenantGuard } from '../../shared/guards/tenant.guard';

@ApiTags('Executions')
@Controller('executions')
@UseGuards(TenantGuard)
export class ExecutionController {
    constructor(private readonly executionService: ExecutionService) { }

    @Post()
    start(
        @Body('workflowId') workflowId: string,
        @Body('inputs') inputs: Record<string, any>,
        @Query('version') version?: string
    ) {
        return this.executionService.start(workflowId, inputs || {}, version);
    }

    @Get(':id')
    getExecution(@Param('id') id: string) {
        return this.executionService.getExecution(id);
    }

    @Post(':id/cancel')
    cancel(@Param('id') id: string) {
        return this.executionService.cancel(id);
    }

    @Post(':id/retry')
    retry(@Param('id') id: string) {
        return this.executionService.retry(id);
    }
}
