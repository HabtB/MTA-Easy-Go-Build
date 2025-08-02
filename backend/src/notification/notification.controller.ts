import { Controller, Post, Get, Body, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('notifications')
@UseGuards(AuthGuard('jwt')) // Secure all notification endpoints with JWT
export class NotificationController {
  constructor(private notificationService: NotificationService) {}

  @Post('subscribe')
  @HttpCode(HttpStatus.OK)
  async subscribe(@Req() req: any, @Body() body: { fcmToken: string }) {
    const { fcmToken } = body;
    
    if (!fcmToken) {
      throw new Error('FCM token is required');
    }

    return this.notificationService.subscribeToAlerts(req.user.userId, fcmToken);
  }

  @Post('test-alert')
  @HttpCode(HttpStatus.OK)
  async testAlert(@Req() req: any, @Body() body: { message: string; data?: any }) {
    const { message, data = {} } = body;
    
    if (!message) {
      throw new Error('Message is required');
    }

    return this.notificationService.sendAlert(req.user.userId, message, data);
  }

  @Post('service-alert')
  @HttpCode(HttpStatus.OK)
  async sendServiceAlert(@Body() body: { 
    alertType: string; 
    message: string; 
    affectedLines?: string[] 
  }) {
    const { alertType, message, affectedLines = [] } = body;
    
    if (!alertType || !message) {
      throw new Error('Alert type and message are required');
    }

    return this.notificationService.sendServiceAlert(alertType, message, affectedLines);
  }

  @Post('payment-notification')
  @HttpCode(HttpStatus.OK)
  async sendPaymentNotification(
    @Req() req: any,
    @Body() body: { transactionId: string; amount: number }
  ) {
    const { transactionId, amount } = body;
    
    if (!transactionId || !amount) {
      throw new Error('Transaction ID and amount are required');
    }

    return this.notificationService.sendPaymentNotification(
      req.user.userId, 
      transactionId, 
      amount
    );
  }

  @Get('status')
  async getNotificationStatus(@Req() req: any) {
    return {
      success: true,
      userId: req.user.userId,
      notificationsEnabled: true,
      supportedTypes: [
        'service_alerts',
        'payment_confirmations', 
        'trip_updates',
        'accessibility_alerts',
        'emergency_notifications'
      ],
      message: 'MTA Easy Go notifications are active'
    };
  }
}
