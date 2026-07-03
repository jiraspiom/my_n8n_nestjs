// src/core/ffl.spec.ts

import { FFLValidator } from './ffl';
import { WorkflowDefinition } from './types';

describe('FFLValidator', () => {
    const validWorkflow: WorkflowDefinition = {
        id: 'test-wf',
        version: '1.0.0',
        nodes: [
            {
                id: 'nodeA',
                type: 'http.request',
                inputs: { url: 'https://api.example.com/data', method: 'GET' },
                outputs: { success: 'object' },
            },
            {
                id: 'nodeB',
                type: 'data.transform',
                inputs: { template: '{{ nodeA.success }}' },
                outputs: { output: 'string' },
            },
        ],
        edges: [
            { from: 'nodeA.success', to: 'nodeB.input' },
        ],
    };

    it('should validate a correct workflow', () => {
        const result = FFLValidator.validate(validWorkflow);
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
    });

    it('should fail when workflow id is missing', () => {
        const invalid = { ...validWorkflow, id: '' };
        const result = FFLValidator.validate(invalid);
        expect(result.isValid).toBe(false);
        expect(result.errors.some(e => e.includes('"id"'))).toBe(true);
    });

    it('should fail when a node has a duplicate ID', () => {
        const invalid: WorkflowDefinition = {
            ...validWorkflow,
            nodes: [
                { id: 'nodeA', type: 'http.request' },
                { id: 'nodeA', type: 'data.transform' },
            ],
            edges: [],
        };
        const result = FFLValidator.validate(invalid);
        expect(result.isValid).toBe(false);
        expect(result.errors.some(e => e.includes('Duplicate node id'))).toBe(true);
    });

    it('should detect cycles in the DAG', () => {
        const cyclic: WorkflowDefinition = {
            id: 'cyclic-wf',
            version: '1.0.0',
            nodes: [
                { id: 'A', type: 'http.request', outputs: { success: 'object' } },
                { id: 'B', type: 'http.request', outputs: { success: 'object' } },
            ],
            edges: [
                { from: 'A.success', to: 'B.input' },
                { from: 'B.success', to: 'A.input' },
            ],
        };
        const result = FFLValidator.validate(cyclic);
        expect(result.isValid).toBe(false);
        expect(result.errors.some(e => e.toLowerCase().includes('cycle'))).toBe(true);
    });

    it('should fail on edge referencing a non-existent node', () => {
        const invalid: WorkflowDefinition = {
            ...validWorkflow,
            edges: [{ from: 'ghostNode.success', to: 'nodeB.input' }],
        };
        const result = FFLValidator.validate(invalid);
        expect(result.isValid).toBe(false);
        expect(result.errors.some(e => e.includes('ghostNode'))).toBe(true);
    });

    it('should fail when edge port format is missing', () => {
        const invalid: WorkflowDefinition = {
            ...validWorkflow,
            edges: [{ from: 'nodeA', to: 'nodeB.input' }],
        };
        const result = FFLValidator.validate(invalid);
        expect(result.isValid).toBe(false);
    });
});
