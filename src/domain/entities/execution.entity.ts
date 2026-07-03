// src/domain/entities/execution.entity.ts

import { VMState } from '../../core/types';

export class ExecutionEntity {
    constructor(
        public readonly executionId: string,
        public readonly workflowId: string,
        public readonly version: string,
        public status: 'running' | 'completed' | 'failed' | 'cancelled',
        public context: Record<string, any>,
        public executedNodes: Record<string, 'completed' | 'skipped' | 'failed'>,
        public ip: number,
        public outputs: Record<string, any>,
        public errors?: any
    ) { }

    static fromVMState(state: VMState): ExecutionEntity {
        return new ExecutionEntity(
            state.executionId,
            state.workflowId,
            state.version,
            state.status,
            { ...state.context },
            { ...state.executedNodes },
            state.ip,
            { ...state.outputs },
            state.errors
        );
    }

    toVMState(): VMState {
        return {
            executionId: this.executionId,
            workflowId: this.workflowId,
            version: this.version,
            status: this.status,
            context: { ...this.context },
            executedNodes: { ...this.executedNodes },
            ip: this.ip,
            outputs: { ...this.outputs },
            events: [],
            logs: [],
            errors: this.errors
        };
    }
}
