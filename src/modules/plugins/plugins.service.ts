// src/modules/plugins/plugins.service.ts

import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PluginManifest, FlowForgePlugin } from './plugin.interface';

@Injectable()
export class PluginsService {
    private plugins: Map<string, PluginManifest> = new Map();

    constructor() {
        // Register some built-in mock plugin manifests for local runs
        this.register({
            id: 'sendEmail',
            version: '1.0.0',
            capabilities: {
                network: ['smtp.mailtrap.io'],
                filesystem: false,
                secrets: true,
                executionTimeLimit: 5000
            }
        });
        this.register({
            id: 'llm.call',
            version: '1.0.0',
            capabilities: {
                network: ['api.openai.com', 'generativelanguage.googleapis.com'],
                filesystem: false,
                secrets: true,
                executionTimeLimit: 15000
            }
        });
    }

    register(manifest: PluginManifest): { success: boolean; message: string } {
        if (!manifest.id || !manifest.version) {
            throw new BadRequestException('Plugin ID and version are required.');
        }

        // Validate capability configurations
        const caps = manifest.capabilities;
        if (!caps) {
            throw new BadRequestException('Plugin capabilities declaration is required.');
        }

        if (typeof caps.executionTimeLimit !== 'number' || caps.executionTimeLimit <= 0) {
            throw new BadRequestException('Execution time limit must be a positive number.');
        }

        this.plugins.set(manifest.id, manifest);
        return {
            success: true,
            message: `Plugin "${manifest.id}" registered successfully with version ${manifest.version}.`
        };
    }

    list(): PluginManifest[] {
        return Array.from(this.plugins.values());
    }

    get(id: string): PluginManifest {
        const plugin = this.plugins.get(id);
        if (!plugin) {
            throw new NotFoundException(`Plugin "${id}" is not registered.`);
        }
        return plugin;
    }

    remove(id: string): { success: boolean; message: string } {
        if (!this.plugins.has(id)) {
            throw new NotFoundException(`Plugin "${id}" is not registered.`);
        }
        this.plugins.delete(id);
        return {
            success: true,
            message: `Plugin "${id}" removed successfully.`
        };
    }

    // Security validation of capabilities prior to execution (ADR-014)
    validateSecurity(id: string, inputs: Record<string, any>): void {
        const manifest = this.get(id);
        const caps = manifest.capabilities;

        // E.g. Check for unauthorized network calls
        if (inputs.url) {
            const url = new URL(inputs.url);
            const isAuthorized = caps.network.some(domain => url.hostname.includes(domain));
            if (!isAuthorized && caps.network.length > 0) {
                throw new BadRequestException(
                    `Security Violation: Plugin "${id}" is not allowed to connect to "${url.hostname}". Authorized domains: ${caps.network.join(', ')}`
                );
            }
        }

        // E.g. Check for filesystem operations
        if (inputs.filepath && !caps.filesystem) {
            throw new BadRequestException(
                `Security Violation: Plugin "${id}" lacks filesystem capabilities to access "${inputs.filepath}".`
            );
        }
    }
}
