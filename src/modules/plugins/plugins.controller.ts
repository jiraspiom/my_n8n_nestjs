// src/modules/plugins/plugins.controller.ts

import { Controller, Post, Get, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PluginsService } from './plugins.service';
import { PluginManifest } from './plugin.interface';
import { TenantGuard } from '../../shared/guards/tenant.guard';

@ApiTags('Plugins')
@Controller('plugins')
@UseGuards(TenantGuard)
export class PluginsController {
    constructor(private readonly pluginsService: PluginsService) { }

    @Get()
    list() {
        return this.pluginsService.list();
    }

    @Post('register')
    register(@Body() manifest: PluginManifest) {
        return this.pluginsService.register(manifest);
    }

    @Get(':id')
    get(@Param('id') id: string) {
        return this.pluginsService.get(id);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.pluginsService.remove(id);
    }
}
