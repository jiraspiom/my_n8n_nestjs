// src/application/use-cases/validate-workflow.use-case.ts

import { Injectable } from '@nestjs/common';
import { WorkflowDefinition } from '../../core/types';
import { FFLValidator } from '../../core/ffl';

@Injectable()
export class ValidateWorkflowUseCase {
    execute(definition: WorkflowDefinition): { isValid: boolean; errors: string[] } {
        return FFLValidator.validate(definition);
    }
}
