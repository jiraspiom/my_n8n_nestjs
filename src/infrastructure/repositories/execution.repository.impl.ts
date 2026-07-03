// src/infrastructure/repositories/execution.repository.impl.ts

import { Injectable } from '@nestjs/common';
import { IExecutionRepository } from '../../domain/interfaces/execution.repository';
import { ExecutionEntity } from '../../domain/entities/execution.entity';
import { FlowForgeDatabase } from '../../core/database';

@Injectable()
export class ExecutionRepositoryImpl implements IExecutionRepository {
    async save(execution: ExecutionEntity): Promise<ExecutionEntity> {
        FlowForgeDatabase.saveExecutionState(execution.toVMState());
        return execution;
    }

    async findOne(executionId: string): Promise<ExecutionEntity | null> {
        const state = FlowForgeDatabase.getExecutionState(executionId);
        if (!state) {
            return null;
        }
        return ExecutionEntity.fromVMState(state);
    }

    async list(): Promise<ExecutionEntity[]> {
        const list = FlowForgeDatabase.listExecutions();
        return list.map(state => ExecutionEntity.fromVMState(state));
    }
}
