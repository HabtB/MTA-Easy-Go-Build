import { Module } from '@nestjs/common';
import { TripPlanningModule } from './trip-planning/trip-planning.module';

@Module({
  controllers: [],
  providers: [],
  imports: [TripPlanningModule],
})
export class TransitModule {}
