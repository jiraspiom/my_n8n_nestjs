// src/modules/plugins/plugin.interface.ts

export class PluginCapabilities {
    network: string[];
    filesystem: boolean;
    secrets: boolean;
    executionTimeLimit: number; // ms
}

export interface FlowForgePlugin {
    id: string;
    version: string;
    capabilities: PluginCapabilities;
    execute(inputs: Record<string, any>): Promise<Record<string, any>>;
}

export class PluginManifest {
    id: string;
    version: string;
    capabilities: PluginCapabilities;
}

