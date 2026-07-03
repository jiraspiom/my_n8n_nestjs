// src/application/use-cases/cancel-execution.use-case.ts

import { Inject, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import type { IExecutionRepository } from '../../domain/interfaces/execution.repository';
import { ExecutionEntity } from '../../domain/entities/execution.entity';
import { FlowForgeDatabase } from '../../core/database';

@Injectable()
export class CancelExecutionUseCase {
    constructor(
        @Inject('IExecutionRepository')
        private readonly executionRepository: IExecutionRepository
    ) { }

    async execute(executionId: string): Promise<{ success: boolean; message: string }> {
        const execution = await this.executionRepository.findOne(executionId);
        if (!execution) {
            throw new NotFoundException(`Execution with ID "${executionId}" not found.`);
        }

        if (execution.status !== 'running') {
            throw new BadRequestException(`Execution "${executionId}" is in "${execution.status}" status and cannot be cancelled.`);
        }

        execution.status = 'cancelled';

        // Salvar no banco compatível de baixo nível para parar o loop background
        const vmState = execution.toVMState();
        vmState.logs.push({
            timestamp: new Date().toISOString(),
            level: 'warn',
            message: 'Execution cancelled by user request.'
        });

        FlowForgeDatabase.saveExecutionState(vmState);
        await this.executionRepository.save(ExecutionEntity.fromVMState(vmState));

        return {
            success: true,
            message: `Cancellation requested for execution "${executionId}".`
        };
    }
}
