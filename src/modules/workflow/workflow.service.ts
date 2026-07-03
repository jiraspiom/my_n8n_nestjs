// src/modules/workflow/workflow.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { FlowForgeDatabase } from '../../core/database';
import { WorkflowDefinition } from '../../core/types';

@Injectable()
export class WorkflowService {
    create(wf: WorkflowDefinition) {
        FlowForgeDatabase.saveWorkflow(wf);
        return { success: true, id: wf.id, version: wf.version };
    }

    findOne(id: string, version?: string): WorkflowDefinition {
        const wf = FlowForgeDatabase.getWorkflow(id, version);
        if (!wf) {
            throw new NotFoundException(`Workflow with ID "${id}"${version ? ` and version "${version}"` : ''} not found.`);
        }
        return wf;
    }

    findVersions(id: string): string[] {
        const versions = FlowForgeDatabase.listWorkflowVersions(id);
        if (versions.length === 0) {
            throw new NotFoundException(`Workflow with ID "${id}" has no versions.`);
        }
        return versions;
    }

    remove(id: string) {
        const existing = FlowForgeDatabase.getWorkflow(id);
        if (!existing) {
            throw new NotFoundException(`Workflow with ID "${id}" not found.`);
        }
        FlowForgeDatabase.deleteWorkflow(id);
        return { success: true, message: `Workflow "${id}" deleted successfully.` };
    }
}
