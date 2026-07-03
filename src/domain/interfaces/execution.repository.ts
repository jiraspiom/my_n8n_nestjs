// src/domain/interfaces/execution.repository.ts

import { ExecutionEntity } from '../entities/execution.entity';

export interface IExecutionRepository {
    save(execution: ExecutionEntity): Promise<ExecutionEntity>;
    findOne(executionId: string): Promise<ExecutionEntity | null>;
    list(): Promise<ExecutionEntity[]>;
}
