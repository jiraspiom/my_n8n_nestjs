// src/application/use-cases/start-execution.use-case.ts

import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { IExecutionRepository } from '../../domain/interfaces/execution.repository';
import type { IWorkflowRepository } from '../../domain/interfaces/workflow.repository';
import { FlowForgeVM } from '../../core/vm';
import { FlowForgeDatabase } from '../../core/database';
import { ExecutionEntity } from '../../domain/entities/execution.entity';
import { WorkflowCompiler } from '../../core/compiler';

@Injectable()
export class StartExecutionUseCase {
    constructor(
        @Inject('IExecutionRepository')
        private readonly executionRepository: IExecutionRepository,
        @Inject('IWorkflowRepository')
        private readonly workflowRepository: IWorkflowRepository
    ) { }

    async execute(workflowId: string, initialInputs: Record<string, any>, version?: string): Promise<ExecutionEntity> {
        const workflow = await this.workflowRepository.findOne(workflowId, version);
        if (!workflow) {
            throw new NotFoundException(`Workflow with ID "${workflowId}" not found.`);
        }

        // Compilar
        const compiled = WorkflowCompiler.compile(workflow.definition);
        const executionId = `exec_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

        const vm = new FlowForgeVM(executionId, compiled.wfis, initialInputs);
        const initialState = vm.getState();

        const entity = ExecutionEntity.fromVMState(initialState);
        await this.executionRepository.save(entity);

        // Salvar checkpoint inicial
        FlowForgeDatabase.saveCheckpoint(executionId, 0, initialState.context, initialState.executedNodes);

        // Rodar assincronamente como na implementação original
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
