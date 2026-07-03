// src/sdk/index.ts

import axios, { AxiosInstance } from 'axios';
import { WorkflowDefinition, VMState, CheckpointData } from '../core/types';

export class FlowForgeClient {
    private axiosInstance: AxiosInstance;

    constructor(options: { baseUrl: string; tenantId: string; apiKey?: string }) {
        this.axiosInstance = axios.create({
            baseURL: options.baseUrl,
            headers: {
                'x-tenant-id': options.tenantId,
                ...(options.apiKey ? { 'Authorization': `Bearer ${options.apiKey}` } : {})
            }
        });
    }

    public readonly workflows = {
        create: async (wf: WorkflowDefinition) => {
            const res = await this.axiosInstance.post('/workflows', wf);
            return res.data;
        },
        get: async (id: string, version?: string) => {
            const res = await this.axiosInstance.get(`/workflows/${id}`, {
                params: { version }
            });
            return res.data;
        },
        listVersions: async (id: string) => {
            const res = await this.axiosInstance.get(`/workflows/${id}/versions`);
            return res.data;
        },
        delete: async (id: string) => {
            const res = await this.axiosInstance.delete(`/workflows/${id}`);
            return res.data;
        },
        compile: async (id: string, version?: string) => {
            const res = await this.axiosInstance.post(`/workflows/${id}/compile`, null, {
                params: { version }
            });
            return res.data;
        }
    };

    public readonly executions = {
        start: async (workflowId: string, inputs: Record<string, any>, version?: string): Promise<VMState> => {
            const res = await this.axiosInstance.post('/executions', { workflowId, inputs }, {
                params: { version }
            });
            return res.data;
        },
        get: async (id: string): Promise<VMState> => {
            const res = await this.axiosInstance.get(`/executions/${id}`);
            return res.data;
        },
        cancel: async (id: string) => {
            const res = await this.axiosInstance.post(`/executions/${id}/cancel`);
            return res.data;
        },
        retry: async (id: string): Promise<VMState> => {
            const res = await this.axiosInstance.post(`/executions/${id}/retry`);
            return res.data;
        },
        getLogs: async (id: string): Promise<any[]> => {
            const res = await this.axiosInstance.get(`/executions/${id}/logs`);
            return res.data;
        },
        getEvents: async (id: string): Promise<any[]> => {
            const res = await this.axiosInstance.get(`/executions/${id}/events`);
            return res.data;
        },
        getTraces: async (id: string): Promise<any> => {
            const res = await this.axiosInstance.get(`/executions/${id}/traces`);
            return res.data;
        }
    };

    public readonly state = {
        get: async (executionId: string): Promise<VMState> => {
            const res = await this.axiosInstance.get(`/state/${executionId}`);
            return res.data;
        },
        getCheckpoints: async (executionId: string): Promise<CheckpointData[]> => {
            const res = await this.axiosInstance.get(`/state/${executionId}/checkpoints`);
            return res.data;
        }
    };

    public readonly runtime = {
        status: async () => {
            const res = await this.axiosInstance.get('/runtime/status');
            return res.data;
        },
        start: async () => {
            const res = await this.axiosInstance.post('/runtime/start');
            return res.data;
        },
        stop: async () => {
            const res = await this.axiosInstance.post('/runtime/stop');
            return res.data;
        }
    };
}
