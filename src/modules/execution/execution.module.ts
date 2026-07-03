import { Module } from '@nestjs/common';
import { ExecutionController } from './execution.controller';
import { ExecutionService } from './execution.service';
import { CompilerModule } from '../compiler/compiler.module';
import { WorkflowModule } from '../workflow/workflow.module';
import { ExecutionRepositoryImpl } from '../../infrastructure/repositories/execution.repository.impl';
import { StartExecutionUseCase } from '../../application/use-cases/start-execution.use-case';
import { CancelExecutionUseCase } from '../../application/use-cases/cancel-execution.use-case';
import { RetryExecutionUseCase } from '../../application/use-cases/retry-execution.use-case';

@Module({
    imports: [CompilerModule, WorkflowModule],
    controllers: [ExecutionController],
    providers: [
        ExecutionService,
        StartExecutionUseCase,
        CancelExecutionUseCase,
        RetryExecutionUseCase,
        {
            provide: 'IExecutionRepository',
            useClass: ExecutionRepositoryImpl,
        },
    ],
    exports: [
        ExecutionService,
        'IExecutionRepository',
    ],
})
export class ExecutionModule { }

