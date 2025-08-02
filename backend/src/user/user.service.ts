import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../shared/prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          phoneNumber: true,
          isVerified: true,
          savedPlaces: true,
          createdAt: true,
          lastLoginAt: true,
          preferences: {
            select: {
              highContrastMode: true,
              largeTextMode: true,
              voiceAnnouncementsOn: true,
              wheelchairAccessible: true,
              defaultTransportMode: true,
              pushNotificationsOn: true,
              locationSharingOn: true,
              preferFasterRoutes: true,
              avoidTransfers: true,
              maxWalkingDistance: true,
            }
          }
        },
      });

      if (!user) {
        throw new NotFoundException('User profile not found');
      }

      // Parse savedPlaces from string to array
      const savedPlacesArray = user.savedPlaces 
        ? user.savedPlaces.split('|').filter(place => place.trim() !== '')
        : [];

      return {
        ...user,
        savedPlaces: savedPlacesArray,
        profileComplete: this.isProfileComplete(user)
      };
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }

  async updateProfile(userId: string, data: {
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    username?: string;
  }) {
    try {
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: {
          ...data,
          updatedAt: new Date()
        },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          phoneNumber: true,
          updatedAt: true
        }
      });

      return {
        success: true,
        message: 'Profile updated successfully',
        user: updatedUser
      };
    } catch (error) {
      console.error('Error updating user profile:', error);
      if (error.code === 'P2002') {
        throw new BadRequestException('Username already exists');
      }
      throw new BadRequestException('Failed to update profile');
    }
  }

  async updatePreferences(userId: string, preferences: {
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
    try {
      // First, check if user preferences exist
      const existingPrefs = await this.prisma.userPreferences.findUnique({
        where: { userId }
      });

      let updatedPreferences;
      if (existingPrefs) {
        // Update existing preferences
        updatedPreferences = await this.prisma.userPreferences.update({
          where: { userId },
          data: {
            ...preferences,
            updatedAt: new Date()
          }
        });
      } else {
        // Create new preferences
        updatedPreferences = await this.prisma.userPreferences.create({
          data: {
            userId,
            ...preferences
          }
        });
      }

      return {
        success: true,
        message: 'Preferences updated successfully',
        preferences: updatedPreferences
      };
    } catch (error) {
      console.error('Error updating user preferences:', error);
      throw new BadRequestException('Failed to update preferences');
    }
  }

  async addSavedPlace(userId: string, place: string) {
    try {
      if (!place || place.trim() === '') {
        throw new BadRequestException('Place name cannot be empty');
      }

      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { savedPlaces: true }
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Parse existing saved places
      const existingPlaces = user.savedPlaces 
        ? user.savedPlaces.split('|').filter(p => p.trim() !== '')
        : [];

      // Check if place already exists
      if (existingPlaces.includes(place.trim())) {
        throw new BadRequestException('Place already saved');
      }

      // Add new place
      const updatedPlaces = [...existingPlaces, place.trim()];
      const savedPlacesString = updatedPlaces.join('|');

      await this.prisma.user.update({
        where: { id: userId },
        data: { savedPlaces: savedPlacesString }
      });

      return {
        success: true,
        message: 'Place saved successfully',
        savedPlaces: updatedPlaces,
        totalSavedPlaces: updatedPlaces.length
      };
    } catch (error) {
      console.error('Error adding saved place:', error);
      throw error;
    }
  }

  async removeSavedPlace(userId: string, place: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { savedPlaces: true }
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Parse existing saved places
      const existingPlaces = user.savedPlaces 
        ? user.savedPlaces.split('|').filter(p => p.trim() !== '')
        : [];

      // Remove the place
      const updatedPlaces = existingPlaces.filter(p => p !== place.trim());
      const savedPlacesString = updatedPlaces.join('|');

      await this.prisma.user.update({
        where: { id: userId },
        data: { savedPlaces: savedPlacesString }
      });

      return {
        success: true,
        message: 'Place removed successfully',
        savedPlaces: updatedPlaces,
        totalSavedPlaces: updatedPlaces.length
      };
    } catch (error) {
      console.error('Error removing saved place:', error);
      throw error;
    }
  }

  async getSavedPlaces(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { savedPlaces: true }
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const savedPlacesArray = user.savedPlaces 
        ? user.savedPlaces.split('|').filter(place => place.trim() !== '')
        : [];

      return {
        success: true,
        savedPlaces: savedPlacesArray,
        totalSavedPlaces: savedPlacesArray.length
      };
    } catch (error) {
      console.error('Error fetching saved places:', error);
      throw error;
    }
  }

  private isProfileComplete(user: any): boolean {
    return !!(
      user.firstName &&
      user.lastName &&
      user.phoneNumber &&
      user.isVerified
    );
  }
}
