// src/modules/plugins/plugin.interface.ts

import { IsNotEmpty, IsString, IsBoolean, IsNumber, IsArray, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class PluginCapabilities {
    @IsArray()
    @IsString({ each: true })
    network: string[];

    @IsBoolean()
    filesystem: boolean;

    @IsBoolean()
    secrets: boolean;

    @IsNumber()
    executionTimeLimit: number; // ms
}

export interface FlowForgePlugin {
    id: string;
    version: string;
    capabilities: PluginCapabilities;
    execute(inputs: Record<string, any>): Promise<Record<string, any>>;
}

export class PluginManifest {
    @IsString()
    @IsNotEmpty()
    id: string;

    @IsString()
    @IsNotEmpty()
    version: string;

    @IsObject()
    @ValidateNested()
    @Type(() => PluginCapabilities)
    capabilities: PluginCapabilities;
}
