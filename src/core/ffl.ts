// src/core/ffl.ts

import { WorkflowDefinition, NodeDef, EdgeDef } from './types';

export interface ValidationResult {
    isValid: boolean;
    errors: string[];
}

export class FFLValidator {
    public static validate(wf: WorkflowDefinition): ValidationResult {
        const errors: string[] = [];

        if (!wf.id || typeof wf.id !== 'string') {
            errors.push('Workflow must have an "id" string.');
        }
        if (!wf.version || typeof wf.version !== 'string') {
            errors.push('Workflow must have a "version" string.');
        }
        if (!wf.nodes || !Array.isArray(wf.nodes)) {
            errors.push('Workflow must have a "nodes" array.');
            return { isValid: false, errors };
        }
        if (!wf.edges || !Array.isArray(wf.edges)) {
            errors.push('Workflow must have an "edges" array.');
            return { isValid: false, errors };
        }

        // Check unique node IDs
        const nodeIds = new Set<string>();
        const nodesMap = new Map<string, NodeDef>();
        for (const node of wf.nodes) {
            if (!node.id) {
                errors.push('All nodes must have an "id".');
                continue;
            }
            if (nodeIds.has(node.id)) {
                errors.push(`Duplicate node id: "${node.id}".`);
            }
            nodeIds.add(node.id);
            nodesMap.set(node.id, node);
        }

        // Check workflow inputs and outputs types
        if (wf.inputs) {
            for (const [key, type] of Object.entries(wf.inputs)) {
                if (!['string', 'number', 'boolean', 'object', 'array'].includes(type)) {
                    errors.push(`Workflow input "${key}" has invalid primitive type: "${type}".`);
                }
            }
        }

        if (wf.outputs) {
            for (const [key, type] of Object.entries(wf.outputs)) {
                if (!['string', 'number', 'boolean', 'object', 'array'].includes(type)) {
                    errors.push(`Workflow output "${key}" has invalid primitive type: "${type}".`);
                }
            }
        }

        // Validate edges
        const adjacencyList = new Map<string, string[]>();
        for (const nodeId of nodeIds) {
            adjacencyList.set(nodeId, []);
        }

        for (const edge of wf.edges) {
            if (!edge.from || !edge.to) {
                errors.push('All edges must have "from" and "to" properties.');
                continue;
            }

            const fromParts = edge.from.split('.');
            const toParts = edge.to.split('.');

            if (fromParts.length < 2) {
                errors.push(`Edge source "from" must be formatted as "nodeId.port": "${edge.from}".`);
                continue;
            }
            if (toParts.length < 2) {
                errors.push(`Edge target "to" must be formatted as "nodeId.port": "${edge.to}".`);
                continue;
            }

            const [fromNodeId, fromPort] = fromParts;
            const [toNodeId, toPort] = toParts;

            if (!nodeIds.has(fromNodeId)) {
                errors.push(`Edge refers to a non-existent source node: "${fromNodeId}" in "${edge.from}".`);
                continue;
            }
            if (!nodeIds.has(toNodeId)) {
                errors.push(`Edge refers to a non-existent target node: "${toNodeId}" in "${edge.to}".`);
                continue;
            }

            // Check port existence/types where applicable
            const fromNode = nodesMap.get(fromNodeId);
            const toNode = nodesMap.get(toNodeId);

            // Verify that output port of fromNode is defined
            if (fromNode?.outputs && !fromNode.outputs[fromPort]) {
                errors.push(`Output port "${fromPort}" does not exist on node "${fromNodeId}".`);
            }

            // Add to adjacency for cycle detection (direction is execution flow fromNode -> toNode)
            adjacencyList.get(fromNodeId)?.push(toNodeId);
        }

        // Cycle detection using DFS
        const visited = new Set<string>();
        const recStack = new Set<string>();
        let hasCycle = false;

        const dfs = (nodeId: string) => {
            visited.add(nodeId);
            recStack.add(nodeId);

            const neighbors = adjacencyList.get(nodeId) || [];
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor)) {
                    dfs(neighbor);
                } else if (recStack.has(neighbor)) {
                    hasCycle = true;
                }
            }

            recStack.delete(nodeId);
        };

        for (const nodeId of nodeIds) {
            if (!visited.has(nodeId)) {
                dfs(nodeId);
            }
        }

        if (hasCycle) {
            errors.push('Workflow graph has cycles (circular dependency detected). It must be a Directed Acyclic Graph (DAG).');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }
}
