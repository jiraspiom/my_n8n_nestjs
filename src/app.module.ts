import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { WorkflowModule } from './modules/workflow/workflow.module';
import { CompilerModule } from './modules/compiler/compiler.module';
import { ExecutionModule } from './modules/execution/execution.module';
import { StateModule } from './modules/state/state.module';
import { ObservabilityModule } from './modules/observability/observability.module';
import { RuntimeModule } from './modules/runtime/runtime.module';

@Module({
  imports: [
    WorkflowModule,
    CompilerModule,
    ExecutionModule,
    StateModule,
    ObservabilityModule,
    RuntimeModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }

