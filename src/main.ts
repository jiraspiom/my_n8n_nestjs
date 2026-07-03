import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Enable CORS for local development and the Visual Builder
  app.enableCors();

  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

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
