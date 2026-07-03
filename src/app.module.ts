import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { WorkflowModule } from './modules/workflow/workflow.module';
import { CompilerModule } from './modules/compiler/compiler.module';
import { ExecutionModule } from './modules/execution/execution.module';
import { StateModule } from './modules/state/state.module';
import { ObservabilityModule } from './modules/observability/observability.module';
import { RuntimeModule } from './modules/runtime/runtime.module';
import { PluginsModule } from './modules/plugins/plugins.module';

import { LoggingMiddleware } from './shared/middlewares/logging.middleware';
import { TenantMiddleware } from './shared/middlewares/tenant.middleware';
import { ResponseTransformInterceptor } from './shared/interceptors/response-transform.interceptor';
import { ErrorMappingInterceptor } from './shared/interceptors/error-mapping.interceptor';

@Module({
  imports: [
    WorkflowModule,
    CompilerModule,
    ExecutionModule,
    StateModule,
    ObservabilityModule,
    RuntimeModule,
    PluginsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseTransformInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ErrorMappingInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggingMiddleware, TenantMiddleware)
      .forRoutes('*');
  }
}



