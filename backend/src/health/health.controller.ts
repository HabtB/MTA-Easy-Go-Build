import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../shared/prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async getHealth() {
    try {
      // Test database connection
      await this.prisma.$queryRaw`SELECT 1`;
      
      return {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'MTA Easy Go Backend',
        version: '1.0.0',
        database: 'connected',
        environment: process.env.NODE_ENV || 'development',
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        service: 'MTA Easy Go Backend',
        version: '1.0.0',
        database: 'disconnected',
        environment: process.env.NODE_ENV || 'development',
        error: error.message,
      };
    }
  }

  @Get('database')
  async getDatabaseStatus() {
    try {
      const userCount = await this.prisma.user.count();
      const stationCount = await this.prisma.station.count();
      const tripCount = await this.prisma.tripHistory.count();
      
      return {
        status: 'connected',
        tables: {
          users: userCount,
          stations: stationCount,
          trips: tripCount,
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }
}
