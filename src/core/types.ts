// src/core/types.ts


import { IsNotEmpty, IsString, IsEmpty } from "class-validator";

export type PrimitiveType = 'string' | 'number' | 'boolean' | 'object' | 'array';

export interface WorkflowInputDef {
    [key: string]: PrimitiveType;
}

export interface WorkflowOutputDef {
    [key: string]: PrimitiveType;
}

export class NodeDef {
    @IsString()
    @IsNotEmpty()
    id: string;

    @IsString()
    @IsNotEmpty()
    type: string;

    inputs?: Record<string, any>;
    outputs?: Record<string, PrimitiveType | string>;
}

export class EdgeDef {
    @IsString()
    @IsNotEmpty()
    from: string; // e.g. "nodeA.outputPort"

    @IsString()
    @IsNotEmpty()
    to: string;   // e.g. "nodeB.inputPort"
}

export class WorkflowDefinition {
    @IsString()
    @IsNotEmpty()
    id: string;

    @IsString()
    @IsNotEmpty()
    version: string;

    @IsEmpty()
    inputs?: WorkflowInputDef;

    @IsEmpty()
    outputs?: WorkflowOutputDef;

    @IsNotEmpty()
    nodes: NodeDef[];

    @IsNotEmpty()
    edges: EdgeDef[];
}

export interface ExecutionPlan {
    workflowId: string;
    version: string;
    steps: string[];
    dependencyGraph: Record<string, string[]>;
}

export type OpCode =
    | 'START_WORKFLOW'
    | 'EXEC_NODE'
    | 'CALL_PLUGIN'
    | 'JUMP'
    | 'IF'
    | 'SET'
    | 'EMIT_EVENT'
    | 'END_WORKFLOW';

export interface WFISInstruction {
    op: OpCode;
    args?: Record<string, any>;
    metadata?: {
        nodeId?: string;
        description?: string;
    };
}

export interface WFIS {
    workflowId: string;
    version: string;
    instructions: WFISInstruction[];
}

export interface VMEvent {
    type: string;
    timestamp: string;
    details: any;
}

export interface VMLog {
    timestamp: string;
    level: 'info' | 'warn' | 'error';
    message: string;
    nodeId?: string;
}

export interface VMState {
    executionId: string;
    workflowId: string;
    version: string;
    status: 'running' | 'completed' | 'failed' | 'cancelled';
    context: Record<string, any>;
    executedNodes: Record<string, 'completed' | 'skipped' | 'failed'>;
    ip: number;
    events: VMEvent[];
    logs: VMLog[];
    outputs: Record<string, any>;
    errors?: any;
}
export class CreateWorkflowDto extends WorkflowDefinition {
}

export interface CheckpointData {
    checkpointId: string;
    executionId: string;
    timestamp: string;
    vmState: {
        instructionPointer: number;
        context: any;
        executedNodes: any;
    };
}
