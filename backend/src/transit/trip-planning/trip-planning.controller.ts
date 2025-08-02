import { Controller, Get, Query } from '@nestjs/common';
import { TripPlanningService } from './trip-planning.service';

@Controller('trips')
export class TripPlanningController {
  constructor(private readonly tripPlanningService: TripPlanningService) {}

  @Get()
  async planTrip(
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('modes') modes?: string,
    @Query('wheelchair') wheelchair?: string,
    @Query('maxWalk') maxWalk?: string,
  ) {
    if (!from || !to) {
      return {
        error: 'Origin and destination parameters are required',
        example: '/api/v1/trips?from=Times Square&to=Brooklyn Bridge&modes=subway'
      };
    }

    // Try Google Directions API first, fallback to OTP if needed
    const transitMode = modes?.includes('subway') ? 'subway' : (modes?.includes('bus') ? 'bus' : 'subway');
    
    try {
      const googleResult = await this.tripPlanningService.proxyGoogleDirections(from, to, transitMode);
      
      if (googleResult.error) {
        // Fallback to OTP if Google API fails
        console.log('Google API failed, falling back to OTP');
        const modeArray = modes ? modes.split(',') : ['subway', 'bus', 'walk'];
        const userPrefs = {
          wheelchairAccessible: wheelchair === 'true',
          maxWalkingDistance: maxWalk ? parseInt(maxWalk) : 800,
          preferFasterRoutes: true,
          avoidTransfers: false
        };
        return this.tripPlanningService.getRealTimeTripUpdates(from, to, modeArray, userPrefs);
      }
      
      // Return Google results in a format compatible with frontend
      return {
        routes: googleResult.routes || [],
        from,
        to,
        timestamp: new Date(),
        dataSource: 'Google Directions API'
      };
      
    } catch (error) {
      console.error('Trip planning error:', error);
      return {
        error: 'Failed to plan trip',
        routes: []
      };
    }
  }

  @Get('live-boards')
  async getLiveBoards(@Query('station') station: string) {
    if (!station) {
      return {
        error: 'Station parameter is required',
        example: '/api/v1/trips/live-boards?station=Union-Sq'
      };
    }
    return this.tripPlanningService.getLiveBoards(station);
  }

  @Get('suggestions')
  async getPlaceSuggestions(@Query('q') query: string) {
    if (!query || query.length < 2) {
      return {
        suggestions: [],
        message: 'Query must be at least 2 characters'
      };
    }
    
    const suggestions = await this.tripPlanningService.getPlaceSuggestions(query);
    return {
      suggestions,
      query,
      timestamp: new Date()
    };
  }

  @Get('proxy-directions')
  async proxyGoogleDirections(
    @Query('origin') origin: string,
    @Query('destination') destination: string,
    @Query('modes') modes?: string,
  ) {
    if (!origin || !destination) {
      return {
        error: 'Origin and destination parameters are required',
        example: '/api/v1/trips/proxy-directions?origin=Times Square&destination=Brooklyn Bridge&modes=subway'
      };
    }
    
    return this.tripPlanningService.proxyGoogleDirections(origin, destination, modes || 'subway');
  }
}
