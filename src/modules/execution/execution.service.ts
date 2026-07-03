// src/modules/execution/execution.service.ts

import { Injectable } from '@nestjs/common';
import { StartExecutionUseCase } from '../../application/use-cases/start-execution.use-case';
import { CancelExecutionUseCase } from '../../application/use-cases/cancel-execution.use-case';
import { RetryExecutionUseCase } from '../../application/use-cases/retry-execution.use-case';
import { FlowForgeDatabase } from '../../core/database';
import { VMState } from '../../core/vm';

@Injectable()
export class ExecutionService {
    constructor(
        private readonly startExecutionUseCase: StartExecutionUseCase,
        private readonly cancelExecutionUseCase: CancelExecutionUseCase,
        private readonly retryExecutionUseCase: RetryExecutionUseCase
    ) { }

    async start(workflowId: string, initialInputs: Record<string, any>, version?: string): Promise<VMState> {
        const entity = await this.startExecutionUseCase.execute(workflowId, initialInputs, version);
        return entity.toVMState();
    }

    getExecution(id: string): VMState {
        // Para leitura direta rápida, mantemos a compatibilidade consultando o FlowForgeDatabase
        const state = FlowForgeDatabase.getExecutionState(id);
        if (!state) {
            throw new Error(`Execution with ID "${id}" not found.`);
        }
        return state;
    }

    async cancel(id: string): Promise<{ success: boolean; message: string }> {
        return this.cancelExecutionUseCase.execute(id);
    }

    async retry(id: string): Promise<VMState> {
        const entity = await this.retryExecutionUseCase.execute(id);
        return entity.toVMState();
    }
}
