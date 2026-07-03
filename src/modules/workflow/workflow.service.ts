// src/modules/workflow/workflow.service.ts

import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import type { IWorkflowRepository } from '../../domain/interfaces/workflow.repository';
import { WorkflowEntity } from '../../domain/entities/workflow.entity';
import { WorkflowDefinition } from '../../core/types';
import { ValidateWorkflowUseCase } from '../../application/use-cases/validate-workflow.use-case';

@Injectable()
export class WorkflowService {
    constructor(
        @Inject('IWorkflowRepository')
        private readonly workflowRepository: IWorkflowRepository,
        private readonly validateWorkflowUseCase: ValidateWorkflowUseCase
    ) { }

    async create(wf: WorkflowDefinition) {
        const validation = this.validateWorkflowUseCase.execute(wf);
        if (!validation.isValid) {
            throw new BadRequestException(`Workflow validation failed: ${validation.errors.join(', ')}`);
        }

        const entity = new WorkflowEntity(wf.id, wf.version, wf);
        await this.workflowRepository.save(entity);
        return { success: true, id: wf.id, version: wf.version };
    }

    async findOne(id: string, version?: string): Promise<WorkflowDefinition> {
        const entity = await this.workflowRepository.findOne(id, version);
        if (!entity) {
            throw new NotFoundException(`Workflow with ID "${id}"${version ? ` and version "${version}"` : ''} not found.`);
        }
        return entity.definition;
    }

    async findVersions(id: string): Promise<string[]> {
        const entities = await this.workflowRepository.findVersions(id);
        if (entities.length === 0) {
            throw new NotFoundException(`Workflow with ID "${id}" has no versions.`);
        }
        return entities.map(e => e.version);
    }

    async remove(id: string) {
        const success = await this.workflowRepository.remove(id);
        if (!success) {
            throw new NotFoundException(`Workflow with ID "${id}" not found.`);
        }
        return { success: true, message: `Workflow "${id}" deleted successfully.` };
    }
}
