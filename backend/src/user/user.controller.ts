import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  UseGuards, 
  Req, 
  HttpCode,
  HttpStatus 
} from '@nestjs/common';
import { UserService } from './user.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('users')
@UseGuards(AuthGuard('jwt')) // Secure all user endpoints with JWT
export class UserController {
  constructor(private userService: UserService) {}

  @Get('profile')
  @HttpCode(HttpStatus.OK)
  async getProfile(@Req() req: any) {
    return this.userService.getProfile(req.user.userId);
  }

  @Put('profile')
  @HttpCode(HttpStatus.OK)
  async updateProfile(@Req() req: any, @Body() body: {
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    username?: string;
  }) {
    return this.userService.updateProfile(req.user.userId, body);
  }

  @Put('preferences')
  @HttpCode(HttpStatus.OK)
  async updatePreferences(@Req() req: any, @Body() body: {
    highContrastMode?: boolean;
    largeTextMode?: boolean;
    voiceAnnouncementsOn?: boolean;
    wheelchairAccessible?: boolean;
    defaultTransportMode?: string;
    pushNotificationsOn?: boolean;
    locationSharingOn?: boolean;
    preferFasterRoutes?: boolean;
    avoidTransfers?: boolean;
    maxWalkingDistance?: number;
  }) {
    return this.userService.updatePreferences(req.user.userId, body);
  }

  @Get('saved-places')
  @HttpCode(HttpStatus.OK)
  async getSavedPlaces(@Req() req: any) {
    return this.userService.getSavedPlaces(req.user.userId);
  }

  @Post('saved-places')
  @HttpCode(HttpStatus.CREATED)
  async addSavedPlace(@Req() req: any, @Body() body: { place: string }) {
    if (!body.place) {
      throw new Error('Place name is required');
    }
    return this.userService.addSavedPlace(req.user.userId, body.place);
  }

  @Delete('saved-places')
  @HttpCode(HttpStatus.OK)
  async removeSavedPlace(@Req() req: any, @Body() body: { place: string }) {
    if (!body.place) {
      throw new Error('Place name is required');
    }
    return this.userService.removeSavedPlace(req.user.userId, body.place);
  }
}
