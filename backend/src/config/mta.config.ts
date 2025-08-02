import { registerAs } from '@nestjs/config';

export const mtaConfig = registerAs('mta', () => ({
  apiKey: process.env.MTA_API_KEY || '',
  gtfsStaticUrl: process.env.MTA_GTFS_STATIC_URL || 'https://api.mta.info/mta/gtfs/static',
  gtfsRealtimeUrl: process.env.MTA_GTFS_REALTIME_URL || 'https://api.mta.info/mta/gtfs/realtime',
  serviceAlertsUrl: process.env.MTA_SERVICE_ALERTS_URL || 'https://api.mta.info/mta/service-alerts',
  elevatorStatusUrl: process.env.MTA_ELEVATOR_STATUS_URL || 'https://api.mta.info/mta/elevator-status',
}));
