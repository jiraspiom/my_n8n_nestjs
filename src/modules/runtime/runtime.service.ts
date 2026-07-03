// src/modules/runtime/runtime.service.ts

import { Injectable } from '@nestjs/common';
import { FlowForgeDatabase } from '../../core/database';

@Injectable()
export class RuntimeService {
    private isSystemStarted = true;
    private readonly SystemStartTime = new Date();

    getStatus() {
        const executions = FlowForgeDatabase.listExecutions();
        const runningCount = executions.filter(e => e.status === 'running').length;
        const completedCount = executions.filter(e => e.status === 'completed').length;
        const failedCount = executions.filter(e => e.status === 'failed').length;

        return {
            status: this.isSystemStarted ? 'running' : 'stopped',
            uptime: `${Math.floor((Date.now() - this.SystemStartTime.getTime()) / 1000)}s`,
            metrics: {
                activeVMWorkers: runningCount,
                totalExecutions: executions.length,
                completed: completedCount,
                failed: failedCount
            }
        };
    }

    start() {
        this.isSystemStarted = true;
        return { success: true, message: 'FlowForge Runtime started successfully.' };
    }

    stop() {
        this.isSystemStarted = false;
        return { success: true, message: 'FlowForge Runtime stopped successfully.' };
    }
}
