// src/domain/entities/plugin.entity.ts

import { PluginCapabilities } from '../../modules/plugins/plugin.interface';

export class PluginEntity {
    constructor(
        public readonly id: string,
        public readonly version: string,
        public readonly capabilities: PluginCapabilities
    ) { }
}
