// src/modules/compiler/compiler.service.ts

import { Injectable, BadRequestException } from '@nestjs/common';
import { WorkflowService } from '../workflow/workflow.service';
import { WorkflowCompiler } from '../../core/compiler';
import { ExecutionPlan, WFIS } from '../../core/types';

@Injectable()
export class CompilerService {
    constructor(private readonly workflowService: WorkflowService) { }

    compile(workflowId: string, version?: string): { plan: ExecutionPlan; wfis: WFIS; compileTime: string } {
        try {
            const wf = this.workflowService.findOne(workflowId, version);
            const startTime = Date.now();
            const compiled = WorkflowCompiler.compile(wf);
            const compileTimeMs = Date.now() - startTime;

            return {
                ...compiled,
                compileTime: `${compileTimeMs}ms`
            };
        } catch (err: any) {
            throw new BadRequestException(`Workflow compilation failed: ${err.message}`);
        }
    }

    getCompileStatus(workflowId: string, version?: string) {
        try {
            const wf = this.workflowService.findOne(workflowId, version);
            const compiled = WorkflowCompiler.compile(wf);
            return {
                workflowId,
                version: wf.version,
                status: 'compiled',
                instructionCount: compiled.wfis.instructions.length,
                nodesCount: compiled.plan.steps.length
            };
        } catch (err: any) {
            return {
                workflowId,
                status: 'error',
                error: err.message
            };
        }
    }
}
