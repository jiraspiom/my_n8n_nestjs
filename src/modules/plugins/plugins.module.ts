// src/modules/plugins/plugins.module.ts

import { Module } from '@nestjs/common';
import { PluginsService } from './plugins.service';
import { PluginsController } from './plugins.controller';

@Module({
    controllers: [PluginsController],
    providers: [PluginsService],
    exports: [PluginsService],
})
export class PluginsModule { }
