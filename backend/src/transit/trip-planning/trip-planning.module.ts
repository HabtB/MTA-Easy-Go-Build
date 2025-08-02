import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TripPlanningService } from './trip-planning.service';
import { TripPlanningController } from './trip-planning.controller';

@Module({
  imports: [HttpModule],
  providers: [TripPlanningService],
  controllers: [TripPlanningController]
})
export class TripPlanningModule {}
