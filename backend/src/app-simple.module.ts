import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './shared/prisma/prisma.module';

@Module({
  imports: [
    // Basic Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      cache: true,
    }),
    
    // Database
    PrismaModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
