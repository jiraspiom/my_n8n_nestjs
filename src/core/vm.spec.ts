// src/core/vm.spec.ts

import { FlowForgeVM } from './vm';
import { WFIS } from './types';

// Mock axios to avoid real HTTP calls
jest.mock('axios', () => {
    const mockAxios = jest.fn().mockResolvedValue({ data: { id: '123', name: 'Order' }, status: 200 });
    return mockAxios;
});

const buildWFIS = (instructions: WFIS['instructions']): WFIS => ({
    workflowId: 'test-wf',
    version: '1.0.0',
    instructions: [
        { op: 'START_WORKFLOW' },
        ...instructions,
        { op: 'END_WORKFLOW' },
    ],
});

describe('FlowForgeVM', () => {

    it('should initialize with status "running"', () => {
        const wfis = buildWFIS([]);
        const vm = new FlowForgeVM('exec_001', wfis, { orderId: '123' });
        expect(vm.getState().status).toBe('running');
        expect(vm.getState().executionId).toBe('exec_001');
    });

    it('should complete execution with END_WORKFLOW and return "completed" status', async () => {
        const wfis = buildWFIS([]);
        const vm = new FlowForgeVM('exec_002', wfis, {});
        const finalState = await vm.run();
        expect(finalState.status).toBe('completed');
    });

    it('should execute START_WORKFLOW and emit "workflow.started" event', async () => {
        const wfis = buildWFIS([]);
        const vm = new FlowForgeVM('exec_003', wfis, {});
        await vm.run();
        const events = vm.getState().events;
        const started = events.find(e => e.type === 'workflow.started');
        expect(started).toBeDefined();
        expect(started!.details.executionId).toBe('exec_003');
    });

    it('should emit "workflow.completed" event on END_WORKFLOW', async () => {
        const wfis = buildWFIS([]);
        const vm = new FlowForgeVM('exec_004', wfis, {});
        await vm.run();
        const events = vm.getState().events;
        const completed = events.find(e => e.type === 'workflow.completed');
        expect(completed).toBeDefined();
    });

    it('should execute EXEC_NODE for http.request and emit node events', async () => {
        const wfis = buildWFIS([
            {
                op: 'EXEC_NODE',
                args: {
                    nodeId: 'fetchOrder',
                    type: 'http.request',
                    inputs: { url: 'https://api.example.com/orders/123', method: 'GET' },
                },
            },
        ]);
        const vm = new FlowForgeVM('exec_005', wfis, {});
        const finalState = await vm.run();
        expect(finalState.status).toBe('completed');
        expect(finalState.executedNodes['fetchOrder']).toBe('completed');
        const started = finalState.events.find(e => e.type === 'node.started');
        expect(started).toBeDefined();
        const nodeCompleted = finalState.events.find(e => e.type === 'node.completed');
        expect(nodeCompleted).toBeDefined();
    });

    it('should execute EXEC_NODE for condition.if and set true/false branch outputs', async () => {
        const wfis = buildWFIS([
            {
                op: 'EXEC_NODE',
                args: {
                    nodeId: 'myCondition',
                    type: 'condition.if',
                    inputs: { condition: '{{ 10 > 5 }}' },
                },
            },
        ]);
        const vm = new FlowForgeVM('exec_006', wfis, {});
        const finalState = await vm.run();
        expect(finalState.executedNodes['myCondition']).toBe('completed');
        expect(finalState.context['myCondition']?.true).toBe(true);
    });

    it('should execute EXEC_NODE for condition.if with false result', async () => {
        const wfis = buildWFIS([
            {
                op: 'EXEC_NODE',
                args: {
                    nodeId: 'myFalseCond',
                    type: 'condition.if',
                    inputs: { condition: '{{ 1 > 100 }}' },
                },
            },
        ]);
        const vm = new FlowForgeVM('exec_007', wfis, {});
        const finalState = await vm.run();
        expect(finalState.context['myFalseCond']?.false).toBe(true);
    });

    it('should execute EXEC_NODE for data.transform and store output', async () => {
        const wfis = buildWFIS([
            {
                op: 'EXEC_NODE',
                args: {
                    nodeId: 'transform1',
                    type: 'data.transform',
                    inputs: { template: { status: 'processed', id: '$inputs.orderId' } },
                },
            },
        ]);
        const vm = new FlowForgeVM('exec_008', wfis, { orderId: 'abc-123' });
        const finalState = await vm.run();
        expect(finalState.executedNodes['transform1']).toBe('completed');
        expect(finalState.context['transform1']?.output).toBeDefined();
    });

    it('should execute EXEC_NODE for event.emit and emit the event', async () => {
        const wfis = buildWFIS([
            {
                op: 'EXEC_NODE',
                args: {
                    nodeId: 'emitter1',
                    type: 'event.emit',
                    inputs: { eventName: 'order.processed', payload: { status: 'ok' } },
                },
            },
        ]);
        const vm = new FlowForgeVM('exec_009', wfis, {});
        const finalState = await vm.run();
        const customEvent = finalState.events.find(e => e.type === 'order.processed');
        expect(customEvent).toBeDefined();
    });

    it('should execute SET instruction and store value in context', async () => {
        const wfis = buildWFIS([
            {
                op: 'SET',
                args: { target: 'testNode.result', sourceExpr: 'hello-world' },
            },
        ]);
        const vm = new FlowForgeVM('exec_010', wfis, {});
        await vm.run();
        expect(vm.getState().context['testNode']?.result).toBe('hello-world');
    });

    it('should fail on unknown instruction and set status to "failed"', async () => {
        const wfis: WFIS = {
            workflowId: 'test-wf',
            version: '1.0.0',
            instructions: [
                { op: 'START_WORKFLOW' },
                // Force an unsupported opcode by casting
                { op: 'UNKNOWN_OP' as any },
            ],
        };
        const vm = new FlowForgeVM('exec_011', wfis, {});
        const finalState = await vm.run();
        expect(finalState.status).toBe('failed');
        expect(finalState.errors).toBeDefined();
    });

    it('should support step() executing one instruction at a time', async () => {
        const wfis = buildWFIS([]);
        const vm = new FlowForgeVM('exec_012', wfis, {});
        // step 1: START_WORKFLOW
        const running1 = await vm.step();
        expect(running1).toBe(true);
        expect(vm.getState().ip).toBe(1);
        // step 2: END_WORKFLOW
        const running2 = await vm.step();
        expect(running2).toBe(false);
        expect(vm.getState().status).toBe('completed');
    });

    it('should restore state with loadState() and resume from checkpoint ip', async () => {
        const wfis = buildWFIS([
            {
                op: 'EXEC_NODE',
                args: {
                    nodeId: 'httpNode',
                    type: 'http.request',
                    inputs: { url: 'https://api.example.com/data', method: 'GET' },
                },
            },
        ]);
        const vm = new FlowForgeVM('exec_013', wfis, {});
        // Run one step to advance
        await vm.step(); // START_WORKFLOW
        const partialState = vm.getState();

        // Create a new VM and restore state
        const vm2 = new FlowForgeVM('exec_013', wfis, {});
        vm2.loadState({ ...partialState });
        expect(vm2.getState().ip).toBe(partialState.ip);

        // Continue to completion
        const finalState = await vm2.run();
        expect(finalState.status).toBe('completed');
    });
});
