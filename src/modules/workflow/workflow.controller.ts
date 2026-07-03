// src/modules/workflow/workflow.controller.ts

import { Controller, Post, Get, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { WorkflowService } from './workflow.service';
import { WorkflowDefinition } from '../../core/types';
import { TenantGuard } from '../../shared/guards/tenant.guard';

@ApiTags('Workflows')
@Controller('workflows')
@UseGuards(TenantGuard)
export class WorkflowController {
    constructor(private readonly workflowService: WorkflowService) { }

    @Post()
    create(@Body() payload: WorkflowDefinition) {
        return this.workflowService.create(payload);
    }

    @Get(':id')
    findOne(@Param('id') id: string, @Query('version') version?: string) {
        return this.workflowService.findOne(id, version);
    }

    @Get(':id/versions')
    findVersions(@Param('id') id: string) {
        return this.workflowService.findVersions(id);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.workflowService.remove(id);
    }
}
