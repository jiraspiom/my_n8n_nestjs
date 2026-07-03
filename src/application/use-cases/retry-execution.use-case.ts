// src/application/use-cases/retry-execution.use-case.ts

import { Inject, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import type { IExecutionRepository } from '../../domain/interfaces/execution.repository';
import type { IWorkflowRepository } from '../../domain/interfaces/workflow.repository';
import { ExecutionEntity } from '../../domain/entities/execution.entity';
import { FlowForgeDatabase } from '../../core/database';
import { FlowForgeVM } from '../../core/vm';
import { WorkflowCompiler } from '../../core/compiler';

@Injectable()
export class RetryExecutionUseCase {
    constructor(
        @Inject('IExecutionRepository')
        private readonly executionRepository: IExecutionRepository,
        @Inject('IWorkflowRepository')
        private readonly workflowRepository: IWorkflowRepository
    ) { }

    async execute(executionId: string): Promise<ExecutionEntity> {
        const execution = await this.executionRepository.findOne(executionId);
        if (!execution) {
            throw new NotFoundException(`Execution with ID "${executionId}" not found.`);
        }

        if (execution.status !== 'failed' && execution.status !== 'cancelled') {
            throw new BadRequestException(`Only failed or cancelled executions can be retried. Current state: "${execution.status}".`);
        }

        const checkpoints = FlowForgeDatabase.getCheckpoints(executionId);
        if (checkpoints.length === 0) {
            throw new BadRequestException(`No checkpoint found for execution "${executionId}". Cannot retry dynamically.`);
        }

        const sortedCheckpoints = [...checkpoints].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
        const lastCheckpoint = sortedCheckpoints[0];

        const workflow = await this.workflowRepository.findOne(execution.workflowId, execution.version);
        if (!workflow) {
            throw new NotFoundException(`Workflow with ID "${execution.workflowId}" not found.`);
        }

        const compiled = WorkflowCompiler.compile(workflow.definition);
        const vm = new FlowForgeVM(executionId, compiled.wfis);

        const vmState = execution.toVMState();
        const restoreState = {
            ...vmState,
            status: 'running' as const,
            ip: lastCheckpoint.vmState.instructionPointer,
            context: { ...lastCheckpoint.vmState.context },
            executedNodes: { ...lastCheckpoint.vmState.executedNodes },
            errors: undefined
        };

        restoreState.logs.push({
            timestamp: new Date().toISOString(),
            level: 'info',
            message: `Retrying execution from checkpoint pointer ${restoreState.ip}`
        });

        vm.loadState(restoreState);
        FlowForgeDatabase.saveExecutionState(restoreState);

        const entity = ExecutionEntity.fromVMState(restoreState);
        await this.executionRepository.save(entity);

        this.runExecutionAsync(executionId, vm);

        return entity;
    }

    private runExecutionAsync(executionId: string, vm: FlowForgeVM) {
        setImmediate(async () => {
            try {
                while (true) {
                    const dbState = FlowForgeDatabase.getExecutionState(executionId);
                    if (dbState && dbState.status === 'cancelled') {
                        vm.loadState(dbState);
                        break;
                    }

                    const currentIp = vm.getState().ip;
                    const running = await vm.step();
                    const nextState = vm.getState();

                    const instructions = vm['instructions'];
                    const completedInst = instructions[currentIp];

                    if (completedInst && (completedInst.op === 'EXEC_NODE' || completedInst.op === 'CALL_PLUGIN')) {
                        FlowForgeDatabase.saveCheckpoint(
                            executionId,
                            nextState.ip,
                            nextState.context,
                            nextState.executedNodes
                        );
                    }

                    const entity = ExecutionEntity.fromVMState(nextState);
                    await this.executionRepository.save(entity);

                    if (!running) {
                        break;
                    }

                    await new Promise(resolve => setTimeout(resolve, 50));
                }
            } catch (err: any) {
                console.error(`Execution error in background VM loop for "${executionId}":`, err);
            }
        });
    }
}
