// src/core/compiler.ts

import { WorkflowDefinition, ExecutionPlan, WFIS, WFISInstruction, NodeDef } from './types';
import { FFLValidator } from './ffl';

export class WorkflowCompiler {
    public static compile(wf: WorkflowDefinition): { plan: ExecutionPlan; wfis: WFIS } {
        // First, validate the workflow definition
        const validation = FFLValidator.validate(wf);
        if (!validation.isValid) {
            throw new Error(`Workflow compilation failed: ${validation.errors.join('; ')}`);
        }

        // Step 1: Compute dependency graph
        // nodeId -> list of predecessor nodeIds (nodes that this node depends on)
        const dependencyGraph: Record<string, string[]> = {};
        // Indegree tracking for topological sort
        const inDegree: Record<string, number> = {};

        for (const node of wf.nodes) {
            dependencyGraph[node.id] = [];
            inDegree[node.id] = 0;
        }

        // edges denote: fromNode -> toNode (toNode depends on fromNode)
        for (const edge of wf.edges) {
            const fromNodeId = edge.from.split('.')[0];
            const toNodeId = edge.to.split('.')[0];

            // toNode depends on fromNode
            if (dependencyGraph[toNodeId] && !dependencyGraph[toNodeId].includes(fromNodeId)) {
                dependencyGraph[toNodeId].push(fromNodeId);
            }
        }

        // Step 2: Linearize graph using Topological Sort (Kahn's or DFS-based)
        // We want a list of nodes in execution order.
        // Kahn's algorithm
        const graphForSort: Record<string, string[]> = {}; // node -> nodes depending on it
        for (const node of wf.nodes) {
            graphForSort[node.id] = [];
        }
        for (const [toNodeId, fromNodeIds] of Object.entries(dependencyGraph)) {
            for (const fromId of fromNodeIds) {
                graphForSort[fromId].push(toNodeId);
                inDegree[toNodeId]++;
            }
        }

        const queue: string[] = [];
        for (const node of wf.nodes) {
            if (inDegree[node.id] === 0) {
                queue.push(node.id);
            }
        }

        const steps: string[] = [];
        while (queue.length > 0) {
            // Sort to make the execution plan generation deterministic
            queue.sort();
            const curr = queue.shift()!;
            steps.push(curr);

            for (const neighbor of graphForSort[curr]) {
                inDegree[neighbor]--;
                if (inDegree[neighbor] === 0) {
                    queue.push(neighbor);
                }
            }
        }

        if (steps.length !== wf.nodes.length) {
            throw new Error('Cyclic dependencies detected in compiler (should have been caught by validator).');
        }

        const plan: ExecutionPlan = {
            workflowId: wf.id,
            version: wf.version,
            steps,
            dependencyGraph,
        };

        // Step 3: Emit instruction list (WFIS)
        const instructions: WFISInstruction[] = [];

        // START_WORKFLOW
        instructions.push({
            op: 'START_WORKFLOW',
            args: {
                workflowId: wf.id,
                version: wf.version,
                inputs: wf.inputs || {},
                outputs: wf.outputs || {}
            },
            metadata: { description: `Start execution of workflow: ${wf.id}` }
        });

        // We can map edges to establish data binding at runtime.
        // edges: Array<{from: 'nodeA.out', to: 'nodeB.in'}>
        // We will save these edge mappings in the start / node instructions.
        // E.g., when node B executes, it resolves variables by resolving:
        // nodeB.in = nodeA.out
        const edgeBindings = wf.edges.map(e => ({
            fromNode: e.from.split('.')[0],
            fromPort: e.from.split('.')[1],
            toNode: e.to.split('.')[0],
            toPort: e.to.split('.')[1],
        }));

        // For each node, place instructions
        // If a node is a conditional branching node code, we can place conditional control flow instructions.
        // E.g. conditional if node:
        // op: 'IF', args: { condition: '{{ getOrder.success.total > 100 }}', thenJumpTo: 'xx', elseJumpTo: 'yy' }
        for (const stepNodeId of steps) {
            const nodeDef = wf.nodes.find(n => n.id === stepNodeId)!;
            const inboundBindings = edgeBindings.filter(b => b.toNode === stepNodeId);

            // We add a preprocess SET instruction to copy outputs of previous nodes to this node's inputs
            for (const binding of inboundBindings) {
                instructions.push({
                    op: 'SET',
                    args: {
                        target: `${stepNodeId}.${binding.toPort}`,
                        sourceExpr: `$context.${binding.fromNode}.${binding.fromPort}`
                    },
                    metadata: {
                        nodeId: stepNodeId,
                        description: `Bind input: ${stepNodeId}.${binding.toPort} = $context.${binding.fromNode}.${binding.fromPort}`
                    }
                });
            }

            // Compile node actions
            if (nodeDef.type === 'condition.if') {
                // Find outgoing branches
                // In FFL, condition.if output ports can be "true" or "false" (or they are connected to other nodes).
                // If "true" is connected to nodeX and "false" to nodeY, we can jump.
                // Actually, FVM executes nodes in topological order, but we can jump if condition is not met.
                // E.g., we set local state and jump over node executions if needed.
                // Or simple: condition.if evaluates expression, writes to its output port "result" (true/false).
                // Let's implement condition.if as writing output port "true" or "false" (boolean) or output result.
                // And we will execute nodes conditionally based on their parent results!
                // To be highly compliant, the VM can execute the condition.if node which evaluates a boolean expression and saves it in state.
                // Let's emit:
                instructions.push({
                    op: 'EXEC_NODE',
                    args: {
                        nodeId: stepNodeId,
                        type: nodeDef.type,
                        inputs: nodeDef.inputs || {}
                    },
                    metadata: {
                        nodeId: stepNodeId,
                        description: `Execute conditional split node "${stepNodeId}"`
                    }
                });
            } else {
                // Regular node execution: CALL_PLUGIN or EXEC_NODE
                // Built-ins: http.request, data.transform, event.emit, plugin.<name>
                const op = nodeDef.type.startsWith('plugin.') ? 'CALL_PLUGIN' : 'EXEC_NODE';
                instructions.push({
                    op,
                    args: {
                        nodeId: stepNodeId,
                        type: nodeDef.type,
                        inputs: nodeDef.inputs || {},
                        outputs: nodeDef.outputs || {}
                    },
                    metadata: {
                        nodeId: stepNodeId,
                        description: `Execute node "${stepNodeId}" (${nodeDef.type})`
                    }
                });
            }
        }

        // Map graph outputs at the end
        // If output is bound from a node:
        if (wf.outputs) {
            for (const [outKey, outType] of Object.entries(wf.outputs)) {
                // Find if any edge maps to output or if it maps to workflow outputs.
                // In FFL, outputs can be bound to node outputs.
                // Let's look for edge where toPort matches output: e.g. edge mapping to workflow output if applicable,
                // or we check if there is an explicit value.
                // Usually, in a workflow definition, outputs are a mapping: key -> sourceExpr (e.g. `$context.validateOrder.output`).
                // We will add instructions to set workflow outputs:
                const finalEdgeBinding = edgeBindings.find(b => b.toNode === 'outputs' && b.toPort === outKey)
                    || edgeBindings.find(b => b.toPort === outKey); // Fallback: look for port name matching key

                if (finalEdgeBinding) {
                    instructions.push({
                        op: 'SET',
                        args: {
                            target: `$outputs.${outKey}`,
                            sourceExpr: `$context.${finalEdgeBinding.fromNode}.${finalEdgeBinding.fromPort}`
                        },
                        metadata: { description: `Map final workflow output: ${outKey}` }
                    });
                }
            }
        }

        // END_WORKFLOW
        instructions.push({
            op: 'END_WORKFLOW',
            metadata: { description: 'End execution of workflow' }
        });

        const wfis: WFIS = {
            workflowId: wf.id,
            version: wf.version,
            instructions
        };

        return { plan, wfis };
    }
}
