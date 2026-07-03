// src/domain/entities/workflow.entity.ts

import { WorkflowDefinition } from '../../core/types';

export class WorkflowEntity {
    constructor(
        public readonly id: string,
        public readonly version: string,
        public readonly definition: WorkflowDefinition,
        public readonly createdAt: Date = new Date()
    ) { }
}
