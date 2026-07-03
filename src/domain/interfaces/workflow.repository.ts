// src/domain/interfaces/workflow.repository.ts

import { WorkflowEntity } from '../entities/workflow.entity';

export interface IWorkflowRepository {
    save(workflow: WorkflowEntity): Promise<WorkflowEntity>;
    findOne(id: string, version?: string): Promise<WorkflowEntity | null>;
    findVersions(id: string): Promise<WorkflowEntity[]>;
    remove(id: string): Promise<boolean>;
}
