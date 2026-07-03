import { Module } from '@nestjs/common';
import { WorkflowController } from './workflow.controller';
import { WorkflowService } from './workflow.service';
import { WorkflowRepositoryImpl } from '../../infrastructure/repositories/workflow.repository.impl';
import { ValidateWorkflowUseCase } from '../../application/use-cases/validate-workflow.use-case';

@Module({
    controllers: [WorkflowController],
    providers: [
        WorkflowService,
        ValidateWorkflowUseCase,
        {
            provide: 'IWorkflowRepository',
            useClass: WorkflowRepositoryImpl,
        },
    ],
    exports: [
        WorkflowService,
        'IWorkflowRepository',
    ],
})
export class WorkflowModule { }

