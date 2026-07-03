// src/application/use-cases/compile-workflow.use-case.ts

import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { IWorkflowRepository } from '../../domain/interfaces/workflow.repository';
import { WorkflowCompiler } from '../../core/compiler';
import { WFIS } from '../../core/types';

@Injectable()
export class CompileWorkflowUseCase {
    constructor(
        @Inject('IWorkflowRepository')
        private readonly workflowRepository: IWorkflowRepository
    ) { }

    async execute(workflowId: string, version?: string): Promise<{ plan: any; wfis: WFIS }> {
        const workflow = await this.workflowRepository.findOne(workflowId, version);
        if (!workflow) {
            throw new NotFoundException(`Workflow with ID "${workflowId}" not found.`);
        }

        return WorkflowCompiler.compile(workflow.definition);
    }
}
