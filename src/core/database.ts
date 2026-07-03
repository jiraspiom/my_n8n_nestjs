// src/core/database.ts

import * as fs from 'fs';
import * as path from 'path';
import { WorkflowDefinition, VMState, CheckpointData } from './types';

export class FlowForgeDatabase {
    private static dbPath = path.join(process.cwd(), 'data', 'db.json');
    private static memDb: {
        workflows: Record<string, WorkflowDefinition[]>; // workflowId -> version array
        executions: Record<string, VMState>;
        checkpoints: Record<string, CheckpointData[]>;
    } = {
            workflows: {},
            executions: {},
            checkpoints: {}
        };

    private static isInitialized = false;

    private static init() {
        if (this.isInitialized) return;
        this.isInitialized = true;

        // Load from disk if it exists
        try {
            const dir = path.dirname(this.dbPath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }

            if (fs.existsSync(this.dbPath)) {
                const fileContent = fs.readFileSync(this.dbPath, 'utf-8');
                const parsed = JSON.parse(fileContent);
                this.memDb = {
                    workflows: parsed.workflows || {},
                    executions: parsed.executions || {},
                    checkpoints: parsed.checkpoints || {}
                };
                console.log('FlowForgeDatabase: Loaded data from disk.');
            }
        } catch (err: any) {
            console.warn('FlowForgeDatabase: Failed to read from disk, falling back to pure in-memory mode.', err.message);
        }
    }

    private static persist() {
        this.init();
        try {
            const dir = path.dirname(this.dbPath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            fs.writeFileSync(this.dbPath, JSON.stringify(this.memDb, null, 2), 'utf-8');
        } catch (err: any) {
            // Ignore write errors in read-only filesystems (e.g. Serverless)
            console.warn('FlowForgeDatabase: Write failed, in-memory updated.', err.message);
        }
    }

    public static saveWorkflow(wf: WorkflowDefinition) {
        this.init();
        if (!this.memDb.workflows[wf.id]) {
            this.memDb.workflows[wf.id] = [];
        }
        // Remove if version already exists to overwrite
        this.memDb.workflows[wf.id] = this.memDb.workflows[wf.id].filter(w => w.version !== wf.version);
        this.memDb.workflows[wf.id].push(wf);
        this.persist();
    }

    public static getWorkflow(id: string, version?: string): WorkflowDefinition | undefined {
        this.init();
        const versions = this.memDb.workflows[id];
        if (!versions || versions.length === 0) return undefined;
        if (!version) {
            // Get latest version
            return [...versions].sort((a, b) => b.version.localeCompare(a.version))[0];
        }
        return versions.find(w => w.version === version);
    }

    public static listWorkflowVersions(id: string): string[] {
        this.init();
        const versions = this.memDb.workflows[id];
        if (!versions) return [];
        return versions.map(w => w.version);
    }

    public static deleteWorkflow(id: string) {
        this.init();
        delete this.memDb.workflows[id];
        this.persist();
    }

    public static saveExecutionState(state: VMState) {
        this.init();
        this.memDb.executions[state.executionId] = { ...state };
        this.persist();
    }

    public static getExecutionState(id: string): VMState | undefined {
        this.init();
        return this.memDb.executions[id];
    }

    public static listExecutions(): VMState[] {
        this.init();
        return Object.values(this.memDb.executions);
    }

    public static saveCheckpoint(executionId: string, ip: number, context: any, executedNodes: any) {
        this.init();
        if (!this.memDb.checkpoints[executionId]) {
            this.memDb.checkpoints[executionId] = [];
        }

        const checkpoint: CheckpointData = {
            checkpointId: `cp_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            executionId,
            timestamp: new Date().toISOString(),
            vmState: {
                instructionPointer: ip,
                context: JSON.parse(JSON.stringify(context)),
                executedNodes: JSON.parse(JSON.stringify(executedNodes))
            }
        };

        this.memDb.checkpoints[executionId].push(checkpoint);
        this.persist();
        return checkpoint;
    }

    public static getCheckpoints(executionId: string): CheckpointData[] {
        this.init();
        return this.memDb.checkpoints[executionId] || [];
    }
}
