// src/modules/compiler/compiler.module.ts

import { Module } from '@nestjs/common';
import { CompilerController } from './compiler.controller';
import { CompilerService } from './compiler.service';
import { WorkflowModule } from '../workflow/workflow.module';

@Module({
    imports: [WorkflowModule],
    controllers: [CompilerController],
    providers: [CompilerService],
    exports: [CompilerService]
})
export class CompilerModule { }
