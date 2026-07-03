// src/infrastructure/repositories/workflow.repository.impl.ts

import { Injectable } from '@nestjs/common';
import { IWorkflowRepository } from '../../domain/interfaces/workflow.repository';
import { WorkflowEntity } from '../../domain/entities/workflow.entity';
import { FlowForgeDatabase } from '../../core/database';

@Injectable()
export class WorkflowRepositoryImpl implements IWorkflowRepository {
    async save(workflow: WorkflowEntity): Promise<WorkflowEntity> {
        FlowForgeDatabase.saveWorkflow(workflow.definition);
        return workflow;
    }

    async findOne(id: string, version?: string): Promise<WorkflowEntity | null> {
        const definition = FlowForgeDatabase.getWorkflow(id, version);
        if (!definition) {
            return null;
        }
        return new WorkflowEntity(definition.id, definition.version, definition);
    }

    async findVersions(id: string): Promise<WorkflowEntity[]> {
        const versions = FlowForgeDatabase.listWorkflowVersions(id);
        const list: WorkflowEntity[] = [];
        for (const version of versions) {
            const def = FlowForgeDatabase.getWorkflow(id, version);
            if (def) {
                list.push(new WorkflowEntity(def.id, def.version, def));
            }
        }
        return list;
    }

    async remove(id: string): Promise<boolean> {
        try {
            FlowForgeDatabase.deleteWorkflow(id);
            return true;
        } catch {
            return false;
        }
    }
}
