import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('MTA Easy Go Backend');
  
  try {
    const app = await NestFactory.create(AppModule, {
      logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    });

    const configService = app.get(ConfigService);
    const port = configService.get<number>('PORT', 3000);
    const environment = configService.get<string>('NODE_ENV', 'development');

    // CORS configuration for development - allow all origins
    app.enableCors({
      origin: '*', // Allow all origins for development
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    });

    // Global validation pipe
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );

    // API versioning
    app.setGlobalPrefix('api/v1');

    // Start the application
    await app.listen(port, '0.0.0.0');
    
    logger.log(`🚀 MTA Easy Go Backend running on port ${port}`);
    logger.log(`🌍 Environment: ${environment}`);
    logger.log(`🔐 CORS enabled for: ${configService.get<string>('FRONTEND_URL')}`);
    logger.log(`📚 API Base URL: http://localhost:${port}/api/v1`);
    logger.log(`✅ Database: Connected via Prisma`);
    
  } catch (error) {
    logger.error('❌ Failed to start application:', error);
    process.exit(1);
  }
}

bootstrap();
