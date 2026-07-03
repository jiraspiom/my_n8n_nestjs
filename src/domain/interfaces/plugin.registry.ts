// src/domain/interfaces/plugin.registry.ts

import { PluginEntity } from '../entities/plugin.entity';

export interface IPluginRegistry {
    register(plugin: PluginEntity): Promise<void>;
    list(): Promise<PluginEntity[]>;
    get(id: string): Promise<PluginEntity | null>;
    remove(id: string): Promise<void>;
}
