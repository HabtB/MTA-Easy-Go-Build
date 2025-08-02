import { Test, TestingModule } from '@nestjs/testing';
import { TripPlanningService } from './trip-planning.service';

describe('TripPlanningService', () => {
  let service: TripPlanningService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TripPlanningService],
    }).compile();

    service = module.get<TripPlanningService>(TripPlanningService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
