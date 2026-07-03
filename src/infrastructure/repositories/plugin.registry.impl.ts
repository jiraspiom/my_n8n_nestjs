// src/infrastructure/repositories/plugin.registry.impl.ts

import { Injectable } from '@nestjs/common';
import { IPluginRegistry } from '../../domain/interfaces/plugin.registry';
import { PluginEntity } from '../../domain/entities/plugin.entity';
import { PluginsService } from '../../modules/plugins/plugins.service';
import { PluginCapabilities } from '../../modules/plugins/plugin.interface';

@Injectable()
export class PluginRegistryImpl implements IPluginRegistry {
    constructor(private readonly pluginsService: PluginsService) { }

    async register(plugin: PluginEntity): Promise<void> {
        this.pluginsService.register({
            id: plugin.id,
            version: plugin.version,
            capabilities: plugin.capabilities
        });
    }

    async list(): Promise<PluginEntity[]> {
        const manifests = this.pluginsService.list();
        return manifests.map(m => new PluginEntity(m.id, m.version, m.capabilities));
    }

    async get(id: string): Promise<PluginEntity | null> {
        try {
            const manifest = this.pluginsService.get(id);
            return new PluginEntity(manifest.id, manifest.version, manifest.capabilities);
        } catch {
            return null;
        }
    }

    async remove(id: string): Promise<void> {
        this.pluginsService.remove(id);
    }
}
