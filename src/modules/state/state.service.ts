// src/modules/state/state.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { FlowForgeDatabase } from '../../core/database';
import { VMState, CheckpointData } from '../../core/types';

@Injectable()
export class StateService {
    getExecutionState(executionId: string): VMState {
        const state = FlowForgeDatabase.getExecutionState(executionId);
        if (!state) {
            throw new NotFoundException(`Execution state not found for ID "${executionId}".`);
        }
        return state;
    }

    getExecutionCheckpoints(executionId: string): CheckpointData[] {
        return FlowForgeDatabase.getCheckpoints(executionId);
    }
}
