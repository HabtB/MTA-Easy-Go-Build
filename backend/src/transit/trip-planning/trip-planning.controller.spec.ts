import { Test, TestingModule } from '@nestjs/testing';
import { TripPlanningController } from './trip-planning.controller';

describe('TripPlanningController', () => {
  let controller: TripPlanningController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TripPlanningController],
    }).compile();

    controller = module.get<TripPlanningController>(TripPlanningController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
