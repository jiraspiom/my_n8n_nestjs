// src/modules/execution/execution.module.ts

import { Module } from '@nestjs/common';
import { ExecutionController } from './execution.controller';
import { ExecutionService } from './execution.service';
import { CompilerModule } from '../compiler/compiler.module';

@Module({
    imports: [CompilerModule],
    controllers: [ExecutionController],
    providers: [ExecutionService],
    exports: [ExecutionService]
})
export class ExecutionModule { }
