#!/usr/bin/env node
// src/cli/bin.ts

import * as fs from 'fs';
import * as path from 'path';
import { FFLValidator } from '../core/ffl';
import { WorkflowCompiler } from '../core/compiler';
import { FlowForgeClient } from '../sdk';

const args = process.argv.slice(2);
const command = args[0];

const API_URL = process.env.FLOWFORGE_URL || 'http://localhost:3000';
const TENANT_ID = process.env.FLOWFORGE_TENANT || 'default-tenant';

const client = new FlowForgeClient({
    baseUrl: API_URL,
    tenantId: TENANT_ID
});

async function main() {
    if (!command || ['help', '--help', '-h'].includes(command)) {
        printHelp();
        return;
    }

    switch (command) {
        case 'init':
            initWorkflow();
            break;

        case 'validate': {
            const file = args[1];
            if (!file) {
                console.error('Error: Please specify the workflow JSON file path.');
                process.exit(1);
            }
            validateWorkflow(file);
            break;
        }

        case 'compile': {
            const file = args[1];
            if (!file) {
                console.error('Error: Please specify the workflow JSON file path.');
                process.exit(1);
            }
            compileWorkflow(file);
            break;
        }

        case 'run': {
            const workflowId = args[1];
            const inputsStr = args[2] || '{}';
            if (!workflowId) {
                console.error('Error: Please specify the workflow ID.');
                process.exit(1);
            }
            let inputs = {};
            try {
                inputs = JSON.parse(inputsStr);
            } catch (err) {
                console.error('Error: Inputs argument must be a valid JSON string.');
                process.exit(1);
            }
            await runWorkflow(workflowId, inputs);
            break;
        }

        case 'status': {
            const executionId = args[1];
            if (!executionId) {
                console.error('Error: Please specify the execution ID.');
                process.exit(1);
            }
            await getExecutionStatus(executionId);
            break;
        }

        default:
            console.error(`Unknown command: "${command}". Run "flowforge --help" for options.`);
            process.exit(1);
    }
}

function printHelp() {
    console.log(`
FlowForge CLI Tool
==================
Usage:
  flowforge <command> [arguments]

Configured API: ${API_URL} | Tenant: ${TENANT_ID}
(You can override these using FLOWFORGE_URL and FLOWFORGE_TENANT env variables)

Commands:
  init                       Create a template workflow.json file.
  validate <file>            Validate syntax and structure of a workflow FFL file.
  compile <file>             Compile a workflow and output instruction plan and WFIS.
  run <workflowId> [inputs]  Deploy and start execution of a compiled workflow.
                             Example: flowforge run order-workflow '{"orderId":"123"}'
  status <executionId>       Fetch details and logs of a running workflow execution.
`);
}

function initWorkflow() {
    const template = {
        id: 'order-workflow',
        version: '1.0.0',
        inputs: {
            orderId: 'string'
        },
        outputs: {
            status: 'string',
            message: 'string'
        },
        nodes: [
            {
                id: 'getOrder',
                type: 'http.request',
                inputs: {
                    url: 'https://jsonplaceholder.typicode.com/posts/{orderId}',
                    method: 'GET'
                },
                outputs: {
                    success: 'order',
                    error: 'error'
                }
            },
            {
                id: 'checkOrder',
                type: 'condition.if',
                inputs: {
                    condition: '$context.getOrder.success !== undefined'
                },
                outputs: {
                    true: 'success',
                    false: 'failed'
                }
            },
            {
                id: 'transformData',
                type: 'data.transform',
                inputs: {
                    template: {
                        status: 'success',
                        message: 'Order {getOrder.success.title} processed!'
                    }
                },
                outputs: {
                    output: 'success'
                }
            }
        ],
        edges: [
            {
                from: 'getOrder.success',
                to: 'checkOrder.condition'
            },
            {
                from: 'checkOrder.true',
                to: 'transformData.input'
            }
        ]
    };

    const outFile = path.join(process.cwd(), 'workflow.json');
    fs.writeFileSync(outFile, JSON.stringify(template, null, 2), 'utf-8');
    console.log(`✔ Initialized skeleton workflow template in: ${outFile}`);
}

function loadWorkflowFile(filePath: string): any {
    const absolutePath = path.resolve(filePath);
    if (!fs.existsSync(absolutePath)) {
        console.error(`Error: File not found at "${filePath}".`);
        process.exit(1);
    }
    try {
        const raw = fs.readFileSync(absolutePath, 'utf-8');
        return JSON.parse(raw);
    } catch (err: any) {
        console.error(`Error: Failed to parse JSON file: ${err.message}`);
        process.exit(1);
    }
}

function validateWorkflow(filePath: string) {
    const wf = loadWorkflowFile(filePath);
    console.log(`Validating workflow "${wf.id || 'unknown'}"...`);
    const result = FFLValidator.validate(wf);
    if (result.isValid) {
        console.log('✔ Workflow is VALID! (RV-001, RV-002, RV-003, RV-004 constraints checked)');
    } else {
        console.error('❌ Workflow is INVALID:');
        result.errors.forEach(err => console.error(`  - ${err}`));
        process.exit(1);
    }
}

function compileWorkflow(filePath: string) {
    const wf = loadWorkflowFile(filePath);
    console.log(`Compiling workflow "${wf.id || 'unknown'}"...`);
    try {
        const { plan, wfis } = WorkflowCompiler.compile(wf);
        console.log('\n✔ Compilation Successful!');
        console.log('\n--- Execution Plan (Topological order) ---');
        plan.steps.forEach((step, idx) => {
            console.log(`  ${idx + 1}. Node: ${step}`);
        });

        console.log('\n--- WFIS Low level instructions ---');
        wfis.instructions.forEach((inst, idx) => {
            console.log(`  [${String(idx).padStart(3, '0')}] ${inst.op.padEnd(16)} ${JSON.stringify(inst.args || {})}`);
        });
    } catch (err: any) {
        console.error(`❌ Compilation failed: ${err.message}`);
        process.exit(1);
    }
}

async function runWorkflow(workflowId: string, inputs: Record<string, any>) {
    console.log(`Instructing API to run workflow "${workflowId}" on Tenant "${TENANT_ID}"...`);
    try {
        const state = await client.executions.start(workflowId, inputs);
        console.log(`✔ Execution started successfully.`);
        console.log(`Execution ID : ${state.executionId}`);
        console.log(`Current Status    : ${state.status}`);
        console.log(`Checking events logs in 2 seconds...`);
        console.log(`Run "flowforge status ${state.executionId}" to inspect logs.`);
    } catch (err: any) {
        console.error(`❌ Action failed: ${err.response?.data?.message || err.message}`);
        process.exit(1);
    }
}

async function getExecutionStatus(executionId: string) {
    console.log(`Fetching execution details for "${executionId}"...`);
    try {
        const state = await client.executions.get(executionId);
        console.log(`\nExecution Details`);
        console.log(`=================`);
        console.log(`Execution ID : ${state.executionId}`);
        console.log(`Workflow ID  : ${state.workflowId} (v${state.version})`);
        console.log(`Status       : ${state.status}`);
        console.log(`Outputs      : ${JSON.stringify(state.outputs, null, 2)}`);

        console.log(`\nSteps Execution Status:`);
        Object.entries(state.executedNodes).forEach(([node, st]) => {
            console.log(`  - Node [${node}]: ${st}`);
        });

        if (state.errors) {
            console.log(`\nErrors encountered:`);
            console.log(`  ${JSON.stringify(state.errors)}`);
        }

        console.log(`\nTrace Logs (${state.logs.length} lines):`);
        state.logs.forEach(log => {
            console.log(`  [${log.timestamp.split('T')[1].substring(0, 8)}] [${log.level.toUpperCase()}] ${log.message}`);
        });
    } catch (err: any) {
        console.error(`❌ Action failed: ${err.response?.data?.message || err.message}`);
        process.exit(1);
    }
}

main().catch(err => {
    console.error('Fatal CLI Error:', err);
    process.exit(1);
});
