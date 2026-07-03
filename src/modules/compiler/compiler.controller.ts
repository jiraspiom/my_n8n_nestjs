// src/modules/compiler/compiler.controller.ts

import { Controller, Post, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CompilerService } from './compiler.service';
import { TenantGuard } from '../../shared/guards/tenant.guard';

@ApiTags('Compiler')
@Controller('workflows')
@UseGuards(TenantGuard)
export class CompilerController {
    constructor(private readonly compilerService: CompilerService) { }

    @Post(':id/compile')
    compile(@Param('id') id: string, @Query('version') version?: string) {
        console.log('Compiling workflow:', id, 'version:', version);
        return this.compilerService.compile(id, version);
    }

    @Get(':id/compile/status')
    getCompileStatus(@Param('id') id: string, @Query('version') version?: string) {
        console.log('Getting compile status for workflow:', id, 'version:', version);
        return this.compilerService.getCompileStatus(id, version);
    }
}
