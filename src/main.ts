import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Enable CORS for local development and the Visual Builder
  app.enableCors();

  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Configure Swagger Document Builder
  const swaggerConfig = new DocumentBuilder()
    .setTitle('FlowForge Platform API')
    .setDescription('Orchestration and runtime workflow execution engine API documentation.')
    .setVersion('1.0.0')
    .addGlobalParameters({
      name: 'x-tenant-id',
      in: 'header',
      required: true,
      description: 'Inquilino / Tenant ID para isolamento de dados',
    })
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api', app, document);

  // Serve the Visual Builder dashboard from src/public at /dashboard
  app.useStaticAssets(join(__dirname, '..', 'src', 'public'), {
    prefix: '/dashboard',
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`\n🚀 FlowForge Platform running at: http://localhost:${port}`);
  console.log(`🎨 Visual Builder dashboard:     http://localhost:${port}/dashboard\n`);
}
bootstrap();
