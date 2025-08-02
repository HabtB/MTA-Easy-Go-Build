import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Alert } from 'react-native';
import { 
  Card, 
  Title, 
  Text, 
  Button, 
  List, 
  Chip, 
  ActivityIndicator,
  Divider
} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_BASE_URL = 'http://192.168.1.134:3000/api/v1';

const AlertsScreen = ({ navigation }) => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    loadAlerts();
    checkNotificationSubscription();
  }, []);

  const loadAlerts = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      
      // Mock alerts data - in real app, this would come from MTA feeds
      const mockAlerts = [
        {
          id: 1,
          type: 'service_change',
          title: 'N/Q/R/W Service Change',
          message: 'Due to signal problems, N/Q/R/W trains are running with delays in both directions.',
          severity: 'moderate',
          lines: ['N', 'Q', 'R', 'W'],
          timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
          isActive: true
        },
        {
          id: 2,
          type: 'planned_work',
          title: 'Weekend Service Advisory',
          message: 'L train service suspended between 8th Ave and Bedford Ave, Sat-Sun, 11:45 PM to 5 AM.',
          severity: 'high',
          lines: ['L'],
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
          isActive: true
        },
        {
          id: 3,
          type: 'good_service',
          title: '4/5/6 Express Service',
          message: 'Good service on all 4/5/6 lines.',
          severity: 'low',
          lines: ['4', '5', '6'],
          timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
          isActive: true
        },
        {
          id: 4,
          type: 'elevator_outage',
          title: 'Elevator Out of Service',
          message: 'Elevator at Times Sq-42 St (N/Q/R/W/S/1/2/3/7) is out of service.',
          severity: 'moderate',
          lines: ['N', 'Q', 'R', 'W', '1', '2', '3', '7'],
          timestamp: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
          isActive: true
        }
      ];

      setAlerts(mockAlerts);
    } catch (error) {
      console.error('Error loading alerts:', error);
      Alert.alert('Error', 'Failed to load service alerts');
    } finally {
      setLoading(false);
    }
  };

  const checkNotificationSubscription = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      // Check if user is subscribed to notifications
      // In real app, this would check backend subscription status
      setSubscribed(true);
    } catch (error) {
      console.error('Error checking subscription:', error);
    }
  };

  const handleSubscribeToNotifications = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Please sign in to subscribe to notifications');
        return;
      }

      const response = await axios.post(
        `${API_BASE_URL}/notifications/subscribe`,
        { deviceToken: 'mock_device_token' },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setSubscribed(true);
        Alert.alert('Success', 'You are now subscribed to service alerts!');
      }
    } catch (error) {
      console.error('Error subscribing to notifications:', error);
      Alert.alert('Error', 'Failed to subscribe to notifications');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    setRefreshing(false);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return '#dc2626';
      case 'moderate':
        return '#d97706';
      case 'low':
        return '#059669';
      default:
        return '#6b7280';
    }
  };

  const getSeverityIcon = (type) => {
    switch (type) {
      case 'service_change':
        return 'alert-circle';
      case 'planned_work':
        return 'wrench';
      case 'good_service':
        return 'check-circle';
      case 'elevator_outage':
        return 'elevator';
      default:
        return 'information';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'service_change':
        return 'Service Change';
      case 'planned_work':
        return 'Planned Work';
      case 'good_service':
        return 'Good Service';
      case 'elevator_outage':
        return 'Accessibility';
      default:
        return 'Alert';
    }
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else {
      return timestamp.toLocaleDateString();
    }
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Notification Subscription */}
      {!subscribed && (
        <Card style={styles.subscriptionCard}>
          <Card.Content>
            <Title style={styles.subscriptionTitle}>🔔 Stay Updated</Title>
            <Text style={styles.subscriptionText}>
              Get real-time service alerts and updates delivered to your device.
            </Text>
            <Button
              mode="contained"
              onPress={handleSubscribeToNotifications}
              style={styles.subscribeButton}
              contentStyle={styles.buttonContent}
              icon="bell-plus"
            >
              Enable Notifications
            </Button>
          </Card.Content>
        </Card>
      )}

      {/* Service Status Overview */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>🚇 Current Service Status</Title>
          <View style={styles.statusOverview}>
            <Chip icon="check-circle" style={styles.goodServiceChip}>
              12 Lines - Good Service
            </Chip>
            <Chip icon="alert-circle" style={styles.delayedServiceChip}>
              4 Lines - Delays
            </Chip>
            <Chip icon="wrench" style={styles.plannedWorkChip}>
              2 Lines - Planned Work
            </Chip>
          </View>
        </Card.Content>
      </Card>

      {/* Active Alerts */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>🚨 Active Service Alerts</Title>
          
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#059669" />
              <Text style={styles.loadingText}>Loading service alerts...</Text>
            </View>
          ) : alerts.length > 0 ? (
            alerts.map((alert, index) => (
              <View key={alert.id}>
                <List.Item
                  title={alert.title}
                  description={alert.message}
                  descriptionNumberOfLines={3}
                  left={(props) => (
                    <List.Icon 
                      {...props} 
                      icon={getSeverityIcon(alert.type)}
                      color={getSeverityColor(alert.severity)}
                    />
                  )}
                  right={() => (
                    <View style={styles.alertMeta}>
                      <Chip 
                        style={[
                          styles.severityChip,
                          { backgroundColor: getSeverityColor(alert.severity) + '20' }
                        ]}
                        textStyle={{ color: getSeverityColor(alert.severity) }}
                      >
                        {getTypeLabel(alert.type)}
                      </Chip>
                      <Text style={styles.timestamp}>
                        {formatTimestamp(alert.timestamp)}
                      </Text>
                      {alert.lines && (
                        <View style={styles.linesContainer}>
                          {alert.lines.slice(0, 3).map((line) => (
                            <Chip key={line} style={styles.lineChip} compact>
                              {line}
                            </Chip>
                          ))}
                          {alert.lines.length > 3 && (
                            <Text style={styles.moreLinesText}>
                              +{alert.lines.length - 3} more
                            </Text>
                          )}
                        </View>
                      )}
                    </View>
                  )}
                  onPress={() => {
                    Alert.alert(
                      alert.title,
                      `${alert.message}\n\nAffected Lines: ${alert.lines?.join(', ') || 'N/A'}\nReported: ${alert.timestamp.toLocaleString()}`,
                      [
                        { text: 'OK' },
                        { 
                          text: 'Plan Alternative Route', 
                          onPress: () => navigation.navigate('Plan')
                        }
                      ]
                    );
                  }}
                  style={styles.alertItem}
                />
                {index < alerts.length - 1 && <Divider />}
              </View>
            ))
          ) : (
            <Text style={styles.noAlertsText}>
              No active service alerts. All systems are running normally! 🎉
            </Text>
          )}
        </Card.Content>
      </Card>

      {/* Quick Actions */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>⚡ Quick Actions</Title>
          <View style={styles.quickActions}>
            <Button
              mode="outlined"
              onPress={() => navigation.navigate('Plan')}
              style={styles.quickActionButton}
              icon="map"
            >
              Plan Trip
            </Button>
            <Button
              mode="outlined"
              onPress={() => navigation.navigate('Live')}
              style={styles.quickActionButton}
              icon="clock"
            >
              Live Boards
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* Alert Preferences */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>⚙️ Alert Preferences</Title>
          <Text style={styles.preferencesText}>
            Customize which alerts you receive and how you're notified.
          </Text>
          <Button
            mode="text"
            onPress={() => navigation.navigate('Profile')}
            style={styles.preferencesButton}
            icon="cog"
          >
            Manage Notification Settings
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  subscriptionCard: {
    margin: 16,
    elevation: 4,
    borderRadius: 12,
    backgroundColor: '#1e293b',
  },
  subscriptionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  subscriptionText: {
    fontSize: 14,
    color: '#cbd5e1',
    marginBottom: 16,
    lineHeight: 20,
  },
  subscribeButton: {
    backgroundColor: '#059669',
  },
  buttonContent: {
    paddingVertical: 8,
  },
  card: {
    margin: 16,
    marginTop: 8,
    elevation: 2,
    borderRadius: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  statusOverview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  goodServiceChip: {
    backgroundColor: '#dcfce7',
    marginBottom: 8,
  },
  delayedServiceChip: {
    backgroundColor: '#fef3c7',
    marginBottom: 8,
  },
  plannedWorkChip: {
    backgroundColor: '#e0f2fe',
    marginBottom: 8,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
  },
  alertItem: {
    paddingVertical: 12,
  },
  alertMeta: {
    alignItems: 'flex-end',
    maxWidth: 120,
  },
  severityChip: {
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  linesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  lineChip: {
    backgroundColor: '#e5e7eb',
    marginRight: 4,
    marginBottom: 2,
  },
  moreLinesText: {
    fontSize: 10,
    color: '#6b7280',
    marginLeft: 4,
  },
  noAlertsText: {
    textAlign: 'center',
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 16,
    fontSize: 16,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    flex: 0.48,
    borderColor: '#059669',
  },
  preferencesText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  preferencesButton: {
    alignSelf: 'flex-start',
  },
});

export default AlertsScreen;
