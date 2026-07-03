// src/modules/state/state.controller.ts

import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { StateService } from './state.service';
import { TenantGuard } from '../../shared/guards/tenant.guard';

@Controller('state')
@UseGuards(TenantGuard)
export class StateController {
    constructor(private readonly stateService: StateService) { }

    @Get(':executionId')
    getExecutionState(@Param('executionId') executionId: string) {
        return this.stateService.getExecutionState(executionId);
    }

    @Get(':executionId/checkpoints')
    getExecutionCheckpoints(@Param('executionId') executionId: string) {
        return this.stateService.getExecutionCheckpoints(executionId);
    }
}
