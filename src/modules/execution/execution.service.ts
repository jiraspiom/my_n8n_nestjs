// src/modules/execution/execution.service.ts

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CompilerService } from '../compiler/compiler.service';
import { FlowForgeDatabase } from '../../core/database';
import { FlowForgeVM, VMState } from '../../core/vm';

@Injectable()
export class ExecutionService {
    constructor(private readonly compilerService: CompilerService) { }

    start(workflowId: string, initialInputs: Record<string, any>, version?: string): VMState {
        // 1. Compile to verify and get instruction set (WFIS)
        const compiled = this.compilerService.compile(workflowId, version);

        const executionId = `exec_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

        // 2. Instantiate VM
        const vm = new FlowForgeVM(executionId, compiled.wfis, initialInputs);

        // Save initial running state
        const initialState = vm.getState();
        FlowForgeDatabase.saveExecutionState(initialState);
        FlowForgeDatabase.saveCheckpoint(executionId, 0, initialState.context, initialState.executedNodes);

        // 3. Trigger VM execution loop asynchronously
        this.runExecutionAsync(executionId, vm);

        return initialState;
    }

    getExecution(id: string): VMState {
        const state = FlowForgeDatabase.getExecutionState(id);
        if (!state) {
            throw new NotFoundException(`Execution with ID "${id}" not found.`);
        }
        return state;
    }

    cancel(id: string): { success: boolean; message: string } {
        const state = this.getExecution(id);
        if (state.status !== 'running') {
            throw new BadRequestException(`Execution "${id}" is in "${state.status}" status and cannot be cancelled.`);
        }

        state.status = 'cancelled';
        state.logs.push({
            timestamp: new Date().toISOString(),
            level: 'warn',
            message: 'Execution cancelled by user request.'
        });

        // Save to stop the background loop
        FlowForgeDatabase.saveExecutionState(state);

        return {
            success: true,
            message: `Cancellation requested for execution "${id}".`
        };
    }

    retry(id: string): VMState {
        const state = this.getExecution(id);
        if (state.status !== 'failed' && state.status !== 'cancelled') {
            throw new BadRequestException(`Only failed or cancelled executions can be retried. Current state: "${state.status}".`);
        }

        // 1. Find last valid checkpoint
        const checkpoints = FlowForgeDatabase.getCheckpoints(id);
        if (checkpoints.length === 0) {
            throw new BadRequestException(`No checkpoint found for execution "${id}". Cannot retry dynamically.`);
        }

        // Sort checkpoints descending by timestamp to get latest
        const sortedCheckpoints = [...checkpoints].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
        const lastCheckpoint = sortedCheckpoints[0];

        // 2. Compile FFL again to get instruction list
        const compiled = this.compilerService.compile(state.workflowId, state.version);

        // 3. Launch a VM and restore execution state
        const vm = new FlowForgeVM(id, compiled.wfis);

        // Construct restoration state
        const restoreState: VMState = {
            ...state,
            status: 'running',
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

        // 4. Trigger VM execution loop asynchronously
        this.runExecutionAsync(id, vm);

        return restoreState;
    }

    private async runExecutionAsync(executionId: string, vm: FlowForgeVM) {
        // Run VM step-by-step asynchronously
        setImmediate(async () => {
            try {
                while (true) {
                    // Check if execution was cancelled in database by client request
                    const dbState = FlowForgeDatabase.getExecutionState(executionId);
                    if (dbState && dbState.status === 'cancelled') {
                        vm.loadState(dbState);
                        break;
                    }

                    const currentIp = vm.getState().ip;

                    // Execute step
                    const running = await vm.step();
                    const nextState = vm.getState();

                    // Checkpoint strategy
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

                    // Save latest runtime state
                    FlowForgeDatabase.saveExecutionState(nextState);

                    if (!running) {
                        break;
                    }

                    // Yield execution thread slightly to avoid freezing Node event loop
                    await new Promise(resolve => setTimeout(resolve, 50));
                }
            } catch (err: any) {
                console.error(`Execution error in background VM loop for "${executionId}":`, err);
            }
        });
    }
}
