// src/core/vm.ts

import { WFIS, WFISInstruction, OpCode, VMEvent, VMLog, VMState } from './types';
export type { VMEvent, VMLog, VMState };
import axios from 'axios';

export class FlowForgeVM {
    private state: VMState;
    private instructions: WFISInstruction[];

    constructor(executionId: string, wfis: WFIS, initialInputs: Record<string, any> = {}) {
        this.instructions = wfis.instructions;
        this.state = {
            executionId,
            workflowId: wfis.workflowId,
            version: wfis.version,
            status: 'running',
            context: {
                $inputs: { ...initialInputs }
            },
            executedNodes: {},
            ip: 0,
            events: [],
            logs: [],
            outputs: {}
        };

        this.log('info', `VM initialized for execution ID: ${executionId}`);
    }

    public getState(): VMState {
        return { ...this.state };
    }

    public loadState(savedState: VMState) {
        this.state = { ...savedState };
        this.log('info', `Session state loaded. Instruction pointer: ${this.state.ip}`);
    }

    private log(level: 'info' | 'warn' | 'error', message: string, nodeId?: string) {
        const logItem: VMLog = {
            timestamp: new Date().toISOString(),
            level,
            message,
            nodeId
        };
        this.state.logs.push(logItem);
        console.log(`[FlowForgeVM ${level.toUpperCase()}]${nodeId ? ` [Node: ${nodeId}]` : ''} ${message}`);
    }

    private emitEvent(type: string, details: any) {
        const eventItem: VMEvent = {
            type,
            timestamp: new Date().toISOString(),
            details
        };
        this.state.events.push(eventItem);
    }

    // Executes one instruction at a time
    public async step(): Promise<boolean> {
        if (this.state.status !== 'running') {
            return false;
        }

        if (this.state.ip >= this.instructions.length) {
            this.state.status = 'completed';
            this.emitEvent('workflow.completed', { workflowId: this.state.workflowId, outputs: this.state.outputs });
            this.log('info', 'Execution reached instruction end. Completed.');
            return false;
        }

        const inst = this.instructions[this.state.ip];
        this.log('info', `Running OP ${inst.op}: ${inst.metadata?.description || ''}`);

        try {
            await this.executeInstruction(inst);
            this.state.ip++;
        } catch (err: any) {
            this.state.status = 'failed';
            this.state.errors = err.message || err;
            this.emitEvent('workflow.failed', { error: this.state.errors });
            this.log('error', `VM execution failed at instruction ${this.state.ip} (${inst.op}): ${err.message}`);
            return false;
        }

        return this.state.status === 'running';
    }

    // Executes the entire instruction set until completion or failure
    public async run(): Promise<VMState> {
        while (await this.step()) {
            // Continue execution
        }
        return this.getState();
    }

    private async executeInstruction(inst: WFISInstruction) {
        switch (inst.op) {
            case 'START_WORKFLOW':
                this.emitEvent('workflow.started', {
                    executionId: this.state.executionId,
                    workflowId: this.state.workflowId,
                    version: this.state.version
                });
                break;

            case 'SET': {
                const { target, sourceExpr } = inst.args || {};
                const val = this.resolveExpression(sourceExpr);
                this.setContextValue(target, val);
                this.log('info', `SET instruction: resolved ${target} = ${JSON.stringify(val)}`);
                break;
            }

            case 'EXEC_NODE':
            case 'CALL_PLUGIN': {
                const { nodeId, type, inputs } = inst.args || {};
                await this.runNode(nodeId, type, inputs);
                break;
            }

            case 'EMIT_EVENT': {
                const { eventName, payloadExpr } = inst.args || {};
                const payload = this.resolveExpression(payloadExpr);
                this.emitEvent(eventName, payload);
                this.log('info', `Event emitted: ${eventName} with payload: ${JSON.stringify(payload)}`);
                break;
            }

            case 'END_WORKFLOW':
                this.state.status = 'completed';
                this.emitEvent('workflow.completed', {
                    workflowId: this.state.workflowId,
                    outputs: this.state.outputs
                });
                break;

            default:
                throw new Error(`Unsupported instruction OpCode: "${inst.op}"`);
        }
    }

    private setContextValue(path: string, val: any) {
        if (path.startsWith('$outputs.')) {
            const outKey = path.substring('$outputs.'.length);
            this.state.outputs[outKey] = val;
        } else {
            const parts = path.split('.');
            if (parts.length === 2) {
                const [nodeId, port] = parts;
                if (!this.state.context[nodeId]) {
                    this.state.context[nodeId] = {};
                }
                this.state.context[nodeId][健全PortPath(port)] = val;
            } else {
                this.state.context[path] = val;
            }
        }
    }

    private resolveExpression(expr: any): any {
        if (typeof expr !== 'string') {
            return expr;
        }

        // Resolve parameter expressions e.g. $context.nodeId.portName or $inputs.param
        if (expr.startsWith('$context.')) {
            const path = expr.substring('$context.'.length);
            const parts = path.split('.');
            if (parts.length === 2) {
                const [nodeId, port] = parts;
                return this.state.context[nodeId]?.[健全PortPath(port)];
            }
            return this.state.context[path];
        }

        if (expr.startsWith('$inputs.')) {
            const key = expr.substring('$inputs.'.length);
            return this.state.context.$inputs?.[key];
        }

        // Check for double curly brackets expression e.g. {{ order.total > 100 }} or {{ $inputs.orderId }}
        if (expr.includes('{{')) {
            return this.evaluateCurlyExpression(expr);
        }

        return expr;
    }

    private evaluateCurlyExpression(expr: string): any {
        // Replace placeholders inside curly braces first
        // Format variables into standard scope variables
        // E.g. to evaluate: {{ getOrder.success.total > 100 }} where getOrder output is context['getOrder']['success'] (which is absolute context)
        // We bind the context to the execution sandbox scope
        let processedExpr = expr;
        // Extract everything between {{ }}
        const match = expr.match(/\{\{([^}]+)\}\}/);
        if (!match) return expr;

        const rawCode = match[1].trim();

        // Map scope variables: replace variable names in expression with their resolved values
        // Find all identifiers like nodeName.portName
        const scope: Record<string, any> = {};
        // Add raw inputs to scope
        for (const [k, v] of Object.entries(this.state.context.$inputs || {})) {
            scope[k] = v;
        }
        // Add other node outputs to scope
        for (const [nodeId, ports] of Object.entries(this.state.context)) {
            if (nodeId.startsWith('$')) continue;
            scope[nodeId] = ports;
        }

        try {
            const keys = Object.keys(scope);
            const values = Object.values(scope);
            const fn = new Function(...keys, `return ${rawCode};`);
            const result = fn(...values);
            return result;
        } catch (err: any) {
            this.log('warn', `Failed to evaluate curly expression "${rawCode}": ${err.message}`);
            return undefined;
        }
    }

    private interpolateTemplate(template: string, nodeInputs: Record<string, any>): string {
        return template.replace(/\{([^}]+)\}/g, (match, path) => {
            // Look up path in node inputs, or workflow inputs, or local context
            const val = this.resolveVariablePath(path, nodeInputs);
            return val !== undefined ? String(val) : match;
        });
    }

    private resolveVariablePath(path: string, nodeInputs: Record<string, any>): any {
        // path could be: orderId, getOrder.success.id, etc.
        const parts = path.split('.');
        let current: any = { ...this.state.context.$inputs, ...nodeInputs };

        // Also search in general context hierarchy
        for (const part of parts) {
            if (current && typeof current === 'object' && part in current) {
                current = current[part];
            } else if (this.state.context[parts[0]]) {
                // Fallback search directly in context (e.g. getOrder.success)
                let ctxVal = this.state.context[parts[0]];
                for (let i = 1; i < parts.length; i++) {
                    if (ctxVal && typeof ctxVal === 'object') {
                        ctxVal = ctxVal[parts[i]];
                    } else {
                        ctxVal = undefined;
                    }
                }
                return ctxVal;
            } else {
                return undefined;
            }
        }
        return current;
    }

    private async runNode(nodeId: string, type: string, rawInputs: Record<string, any>) {
        // 1. Check if node execution can proceed
        // If the node depends on inputs that were mapped via SET but evaluated to undefined (meaning bypass), we skip.
        // Also, if the inputs contain undefined values from mapping, we consider it skipped.
        const nodeState = this.state.context[nodeId] || {};
        const boundInputs: Record<string, any> = {};

        // Copy explicit static inputs defined on node
        for (const [k, v] of Object.entries(rawInputs || {})) {
            boundInputs[k] = this.resolveExpression(v);
        }

        // Merge any inputs pre-mapped into context via SET (dynamic edge bindings)
        for (const [k, v] of Object.entries(nodeState)) {
            if (k.startsWith('i_')) {
                const inputPort = k.substring(2);
                boundInputs[inputPort] = v;
            }
        }

        // If this node depends on a branch and all incoming dynamic bindings are undefined/inactive, skip execution of this node.
        const dynamicBindingKeys = Object.keys(nodeState).filter(k => k.startsWith('i_'));
        if (dynamicBindingKeys.length > 0) {
            const allDynamicBindingsUndefined = dynamicBindingKeys.every(k => nodeState[k] === undefined);
            if (allDynamicBindingsUndefined) {
                this.state.executedNodes[nodeId] = 'skipped';
                this.log('warn', `Skipping node "${nodeId}" execution because incoming input ports are undefined`, nodeId);
                this.emitEvent('node.skipped', { nodeId, type });
                return;
            }
        }

        this.emitEvent('node.started', { nodeId, type });

        try {
            let nodeOutputs: Record<string, any> = {};

            if (type === 'http.request') {
                const method = (boundInputs.method || 'GET').toUpperCase();
                // Interpolate URL parameters
                let url = boundInputs.url || '';
                url = this.interpolateTemplate(url, boundInputs);

                this.log('info', `Making HTTP Request: ${method} ${url}`, nodeId);

                try {
                    const res = await axios({
                        method,
                        url,
                        data: boundInputs.body,
                        headers: boundInputs.headers || {},
                        timeout: 10000
                    });
                    nodeOutputs = {
                        success: res.data,
                        statusCode: res.status
                    };
                    this.log('info', `HTTP Request success. Status: ${res.status}`, nodeId);
                } catch (httpErr: any) {
                    nodeOutputs = {
                        error: httpErr.response?.data || httpErr.message,
                        statusCode: httpErr.response?.status || 500
                    };
                    this.log('warn', `HTTP Request failed: ${httpErr.message}`, nodeId);
                }
            } else if (type === 'condition.if') {
                const cond = boundInputs.condition;
                const result = !!this.resolveExpression(cond);
                this.log('info', `Conditional condition.if evaluated to: ${result}`, nodeId);

                // condition.if outputs to "true" key or "false" key to trigger branching
                if (result) {
                    nodeOutputs = { true: true };
                } else {
                    nodeOutputs = { false: true };
                }
            } else if (type === 'data.transform') {
                // Transform data using expression or template mapping
                const template = boundInputs.template;
                let output: any;

                if (typeof template === 'string') {
                    output = this.interpolateTemplate(template, boundInputs);
                } else if (template && typeof template === 'object') {
                    // Deep map / resolve values in template
                    output = this.resolveDeepObject(template, boundInputs);
                } else {
                    output = boundInputs.input || boundInputs;
                }

                nodeOutputs = { output };
                this.log('info', `Data transform completed: ${JSON.stringify(output)}`, nodeId);
            } else if (type === 'event.emit') {
                const name = boundInputs.eventName || 'custom_event';
                const payload = boundInputs.payload || {};
                this.emitEvent(name, payload);
                nodeOutputs = { success: true };
                this.log('info', `Emitted system event: ${name}`, nodeId);
            } else if (type.startsWith('plugin.')) {
                // Call Plugin capability simulation (can extend with registered plugins in the app)
                const pluginName = type.substring('plugin.'.length);
                this.log('info', `Executing plugin: ${pluginName}`, nodeId);
                // Emulate some default mock plugin behaviors
                nodeOutputs = {
                    success: true,
                    timestamp: new Date().toISOString(),
                    plugin: pluginName,
                    result: boundInputs
                };
            } else {
                throw new Error(`Unknown node execution type: "${type}"`);
            }

            // Save outputs of the executed node
            this.state.context[nodeId] = {
                ...nodeState, // preserve inputs
                ...nodeOutputs // write outputs
            };

            this.state.executedNodes[nodeId] = 'completed';
            this.emitEvent('node.completed', { nodeId, type, outputs: nodeOutputs });
        } catch (err: any) {
            this.state.executedNodes[nodeId] = 'failed';
            this.emitEvent('node.failed', { nodeId, type, error: err.message });
            throw err;
        }
    }

    private resolveDeepObject(obj: any, boundInputs: Record<string, any>): any {
        if (typeof obj === 'string') {
            if (obj.startsWith('{{') || obj.startsWith('$')) {
                return this.resolveExpression(obj);
            }
            return this.interpolateTemplate(obj, boundInputs);
        }
        if (Array.isArray(obj)) {
            return obj.map(item => this.resolveDeepObject(item, boundInputs));
        }
        if (obj !== null && typeof obj === 'object') {
            const result: Record<string, any> = {};
            for (const [k, v] of Object.entries(obj)) {
                result[k] = this.resolveDeepObject(v, boundInputs);
            }
            return result;
        }
        return obj;
    }
}

// Map port names cleanly to avoid matching issues
function 健全PortPath(port: string): string {
    // If edge connects to port, we prefix input ports with "i_" and output ports directly
    // inputs: input -> i_input
    if (['input', 'url', 'method', 'body', 'condition', 'template'].includes(port)) {
        return 'i_' + port;
    }
    return port;
}
