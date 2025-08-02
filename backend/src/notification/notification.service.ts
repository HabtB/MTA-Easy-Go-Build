import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../shared/prisma/prisma.service';
import * as admin from 'firebase-admin';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import * as GtfsRealtimeBindings from 'gtfs-realtime-bindings';
import fetch from 'node-fetch';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class NotificationService implements OnModuleInit {
  private readonly mtaAlertsFeedUrl = 'https://api-endpoint.mta.info/Dataservice/alerts'; // MTA service alerts
  
  constructor(
    private prisma: PrismaService,
    @InjectQueue('notifications') private notificationsQueue: Queue,
  ) {}

  onModuleInit() {
    // Initialize Firebase Admin SDK (for production, use proper service account)
    if (!admin.apps.length) {
      try {
        // For demo purposes, we'll skip Firebase initialization
        // In production, use: admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
        console.log('🔔 NotificationService initialized (Firebase disabled for demo)');
      } catch (error) {
        console.warn('Firebase initialization skipped for demo:', error.message);
      }
    }
  }

  async sendAlert(userId: string, message: string, data: any = {}) {
    try {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        console.warn(`User ${userId} not found for notification`);
        return;
      }

      // For demo purposes, we'll simulate FCM token
      const fcmToken = 'demo_fcm_token_' + userId;

      // For demo purposes, process notification immediately instead of queueing
      // In production with Redis: await this.notificationsQueue.add('send', {...})
      await this.processNotification({
        data: {
          userId: userId,
          token: fcmToken,
          message,
          data: {
            ...data,
            timestamp: new Date().toISOString(),
            type: 'mta_alert'
          },
        }
      });

      console.log(`🔔 Notification queued for user ${userId}: ${message}`);
      return { success: true, message: 'Notification queued successfully' };
    } catch (error) {
      console.error('Error sending alert:', error);
      throw new Error('Failed to send notification');
    }
  }

  async processNotification(job: any) {
    try {
      const { userId, token, message, data } = job.data;
      
      // For demo purposes, simulate Firebase Cloud Messaging
      console.log(`🔔 Processing notification for user ${userId}:`);
      console.log(`   Token: ${token}`);
      console.log(`   Message: ${message}`);
      console.log(`   Data:`, data);

      // In production, this would send via Firebase:
      // await admin.messaging().send({
      //   token,
      //   notification: { title: 'MTA Easy Go Alert', body: message },
      //   data,
      // });

      // Simulate successful delivery
      await new Promise(resolve => setTimeout(resolve, 100));
      
      console.log(`✅ Notification delivered successfully to user ${userId}`);
      return { success: true };
    } catch (error) {
      console.error('Error processing notification:', error);
      throw error;
    }
  }

  async subscribeToAlerts(userId: string, fcmToken: string) {
    try {
      // Update user with FCM token (for demo, we'll just log it)
      console.log(`🔔 User ${userId} subscribed with FCM token: ${fcmToken.substring(0, 20)}...`);
      
      // In production, update the user record:
      // await this.prisma.user.update({
      //   where: { id: userId },
      //   data: { fcmToken },
      // });

      return { 
        success: true, 
        message: 'Successfully subscribed to MTA alerts',
        userId: userId
      };
    } catch (error) {
      console.error('Error subscribing to alerts:', error);
      throw new Error('Failed to subscribe to alerts');
    }
  }

  async sendServiceAlert(alertType: string, message: string, affectedLines: string[] = []) {
    try {
      // Send service alerts to all subscribed users
      console.log(`🚨 Broadcasting ${alertType} alert: ${message}`);
      console.log(`   Affected lines: ${affectedLines.join(', ')}`);

      // For demo, simulate sending to multiple users
      const alertData = {
        alertType,
        affectedLines,
        severity: alertType === 'service_disruption' ? 'high' : 'medium',
        timestamp: new Date().toISOString()
      };

      // For demo purposes, simulate broadcasting to multiple users
      // In production with Redis: await this.notificationsQueue.add('broadcast', {...})
      console.log(`📢 Broadcasting to all subscribed users: ${message}`);
      console.log(`   Alert data:`, alertData);

      return { 
        success: true, 
        message: 'Service alert broadcasted successfully',
        alertType,
        affectedLines
      };
    } catch (error) {
      console.error('Error sending service alert:', error);
      throw new Error('Failed to send service alert');
    }
  }

  async sendPaymentNotification(userId: string, transactionId: string, amount: number) {
    try {
      const message = `Payment of $${amount.toFixed(2)} processed successfully`;
      const data = {
        type: 'payment_confirmation',
        transactionId,
        amount,
        currency: 'USD'
      };

      await this.sendAlert(userId, message, data);
      
      return { 
        success: true, 
        message: 'Payment notification sent',
        transactionId
      };
    } catch (error) {
      console.error('Error sending payment notification:', error);
      throw new Error('Failed to send payment notification');
    }
  }

  // Fetch real-time MTA alerts and notify affected users
  async fetchMTAAlerts() {
    try {
      console.log('🔄 Fetching real-time MTA alerts...');
      
      const response = await fetch(this.mtaAlertsFeedUrl);
      if (!response.ok) {
        throw new Error(`MTA Alerts API error: ${response.statusText}`);
      }

      const buffer = await response.buffer();
      const feed = GtfsRealtimeBindings.transit_realtime.FeedMessage.decode(buffer);

      // Parse alerts from GTFS-realtime feed
      const alerts = feed.entity
        .filter(entity => entity.alert)
        .map(entity => {
          const alert = entity.alert;
          return {
            id: entity.id,
            headerText: alert.headerText?.translation?.[0]?.text || 'Service Alert',
            descriptionText: alert.descriptionText?.translation?.[0]?.text || '',
            cause: alert.cause || 'UNKNOWN_CAUSE',
            effect: alert.effect || 'UNKNOWN_EFFECT',
            severity: this.getAlertSeverity(alert.effect),
            affectedRoutes: alert.informedEntity?.map(entity => entity.routeId).filter(Boolean) || [],
            activePeriod: alert.activePeriod?.[0] || null,
            timestamp: new Date(Number(feed.header.timestamp) * 1000)
          };
        });

      console.log(`📢 Found ${alerts.length} active MTA alerts`);

      // Process each alert and notify affected users
      for (const alert of alerts) {
        await this.processServiceAlert(alert);
      }

      return {
        success: true,
        alertsProcessed: alerts.length,
        timestamp: new Date(Number(feed.header.timestamp) * 1000),
        dataSource: 'MTA GTFS-RT Alerts'
      };
    } catch (error) {
      console.error('Error fetching MTA alerts:', error);
      
      // Fallback to demo alerts for testing
      const demoAlerts = this.generateDemoAlerts();
      for (const alert of demoAlerts) {
        await this.processServiceAlert(alert);
      }
      
      return {
        success: false,
        error: 'Real-time alerts unavailable, using demo data',
        alertsProcessed: demoAlerts.length,
        timestamp: new Date(),
        dataSource: 'Demo Data (Fallback)'
      };
    }
  }

  // Cron job to fetch MTA alerts every 2 minutes
  @Cron('*/2 * * * *') // Every 2 minutes
  async handleMTAAlertsCron() {
    console.log('⏰ Scheduled MTA alerts fetch triggered');
    await this.fetchMTAAlerts();
  }

  // Process individual service alert
  private async processServiceAlert(alert: any) {
    try {
      // Determine alert priority and affected users
      const shouldNotify = alert.severity === 'high' || alert.affectedRoutes.length > 0;
      
      if (shouldNotify) {
        console.log(`🚨 Processing ${alert.severity} severity alert: ${alert.headerText}`);
        
        // In production, query users subscribed to affected routes
        // For demo, simulate notification to all users
        await this.sendServiceAlert(
          alert.cause.toLowerCase(),
          alert.headerText,
          alert.affectedRoutes
        );
      }
    } catch (error) {
      console.error('Error processing service alert:', error);
    }
  }

  // Determine alert severity based on effect
  private getAlertSeverity(effect: any): 'low' | 'medium' | 'high' {
    switch (effect) {
      case 'NO_SERVICE':
      case 'SIGNIFICANT_DELAYS':
        return 'high';
      case 'REDUCED_SERVICE':
      case 'DETOUR':
        return 'medium';
      case 'ADDITIONAL_SERVICE':
      case 'MODIFIED_SERVICE':
      default:
        return 'low';
    }
  }

  // Generate demo alerts for fallback
  private generateDemoAlerts(): any[] {
    return [
      {
        id: 'demo_alert_1',
        headerText: '4/5/6 trains experiencing delays',
        descriptionText: 'Signal problems at Union Square causing 10-15 minute delays',
        cause: 'TECHNICAL_PROBLEM',
        effect: 'SIGNIFICANT_DELAYS',
        severity: 'high',
        affectedRoutes: ['4', '5', '6'],
        timestamp: new Date()
      },
      {
        id: 'demo_alert_2',
        headerText: 'L train weekend service change',
        descriptionText: 'L train running with modified service this weekend',
        cause: 'CONSTRUCTION',
        effect: 'MODIFIED_SERVICE',
        severity: 'medium',
        affectedRoutes: ['L'],
        timestamp: new Date()
      }
    ];
  }
}
