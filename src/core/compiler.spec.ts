// src/core/compiler.spec.ts

import { WorkflowCompiler } from './compiler';
import { WorkflowDefinition } from './types';

const sampleWorkflow: WorkflowDefinition = {
    id: 'order-workflow',
    version: '1.0.0',
    inputs: { orderId: 'string' },
    outputs: { status: 'string' },
    nodes: [
        {
            id: 'getOrder',
            type: 'http.request',
            inputs: { url: 'https://api.example.com/orders/{orderId}', method: 'GET' },
            outputs: { success: 'object', error: 'object' },
        },
        {
            id: 'checkOrder',
            type: 'condition.if',
            inputs: { condition: '{{ getOrder.success !== undefined }}' },
            outputs: { true: 'success', false: 'failed' },
        },
        {
            id: 'transformData',
            type: 'data.transform',
            inputs: { template: { status: 'processed' } },
            outputs: { output: 'object' },
        },
    ],
    edges: [
        { from: 'getOrder.success', to: 'checkOrder.condition' },
        { from: 'checkOrder.true', to: 'transformData.input' },
    ],
};

describe('WorkflowCompiler', () => {
    it('should compile a valid workflow without throwing', () => {
        expect(() => WorkflowCompiler.compile(sampleWorkflow)).not.toThrow();
    });

    it('should produce an ExecutionPlan with all nodes', () => {
        const { plan } = WorkflowCompiler.compile(sampleWorkflow);
        expect(plan.workflowId).toBe('order-workflow');
        expect(plan.version).toBe('1.0.0');
        expect(plan.steps).toHaveLength(3);
        expect(plan.steps).toContain('getOrder');
        expect(plan.steps).toContain('checkOrder');
        expect(plan.steps).toContain('transformData');
    });

    it('should produce WFIS with START_WORKFLOW and END_WORKFLOW instructions', () => {
        const { wfis } = WorkflowCompiler.compile(sampleWorkflow);
        const ops = wfis.instructions.map(i => i.op);
        expect(ops[0]).toBe('START_WORKFLOW');
        expect(ops[ops.length - 1]).toBe('END_WORKFLOW');
    });

    it('should contain EXEC_NODE instructions for each node', () => {
        const { wfis } = WorkflowCompiler.compile(sampleWorkflow);
        const execNodeInsts = wfis.instructions.filter(i => i.op === 'EXEC_NODE' || i.op === 'CALL_PLUGIN');
        expect(execNodeInsts.length).toBeGreaterThanOrEqual(3);
    });

    it('should contain SET instructions to bind edge data between nodes', () => {
        const { wfis } = WorkflowCompiler.compile(sampleWorkflow);
        const setInsts = wfis.instructions.filter(i => i.op === 'SET');
        expect(setInsts.length).toBeGreaterThan(0);
    });

    it('should preserve topological ordering: getOrder before checkOrder before transformData', () => {
        const { plan } = WorkflowCompiler.compile(sampleWorkflow);
        const iGet = plan.steps.indexOf('getOrder');
        const iCheck = plan.steps.indexOf('checkOrder');
        const iTransform = plan.steps.indexOf('transformData');
        expect(iGet).toBeLessThan(iCheck);
        expect(iCheck).toBeLessThan(iTransform);
    });

    it('should throw if workflow has validation errors', () => {
        const badWorkflow: WorkflowDefinition = {
            ...sampleWorkflow,
            id: '', // invalid: missing ID
        };
        expect(() => WorkflowCompiler.compile(badWorkflow)).toThrow(/compilation failed/i);
    });

    it('should be deterministic: same input → same WFIS order', () => {
        const { wfis: a } = WorkflowCompiler.compile(sampleWorkflow);
        const { wfis: b } = WorkflowCompiler.compile(sampleWorkflow);
        const opsA = a.instructions.map(i => `${i.op}:${i.metadata?.nodeId || ''}`);
        const opsB = b.instructions.map(i => `${i.op}:${i.metadata?.nodeId || ''}`);
        expect(opsA).toEqual(opsB);
    });
});
