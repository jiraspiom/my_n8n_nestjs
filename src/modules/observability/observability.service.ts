import { Injectable, NotFoundException } from '@nestjs/common';
import { FlowForgeDatabase } from '../../core/database';
import { VMEvent } from '../../core/types';

@Injectable()
export class ObservabilityService {
    private getExecution(id: string) {
        const state = FlowForgeDatabase.getExecutionState(id);
        if (!state) {
            throw new NotFoundException(`Execution with ID "${id}" not found.`);
        }
        return state;
    }

    getLogs(executionId: string) {
        const state = this.getExecution(executionId);
        return state.logs;
    }

    getEvents(executionId: string) {
        const state = this.getExecution(executionId);
        return state.events;
    }

    getTraces(executionId: string) {
        const state = this.getExecution(executionId);
        // Traces represent the flow path of executed nodes
        return {
            executionId: state.executionId,
            workflowId: state.workflowId,
            version: state.version,
            status: state.status,
            executedNodes: state.executedNodes,
            stepsCount: Object.keys(state.executedNodes).length,
            logsCount: state.logs.length,
            eventsCount: state.events.length,
            traces: state.events.filter((e: VMEvent) => e.type.startsWith('node.'))
        };
    }
}
