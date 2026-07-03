// src/domain/value-objects/workflow-id.vo.ts

import { BadRequestException } from '@nestjs/common';

export class WorkflowId {
    private constructor(private readonly value: string) { }

    public getValue(): string {
        return this.value;
    }

    public static create(value: string): WorkflowId {
        if (!value || value.trim() === '') {
            throw new BadRequestException('Workflow ID cannot be empty.');
        }
        if (value.length < 3) {
            throw new BadRequestException('Workflow ID must be at least 3 characters long.');
        }
        return new WorkflowId(value);
    }
}
