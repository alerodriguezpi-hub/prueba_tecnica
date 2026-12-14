import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

// Carga las variables del archivo .env si existe (Node 20.12+)
try {
  process.loadEnvFile();
} catch {
  // sin archivo .env: se usan las variables del sistema
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: 'http://localhost:5173',
  });

  await app.listen(3000);
}
bootstrap();
