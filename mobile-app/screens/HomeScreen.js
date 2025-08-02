import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, RefreshControl } from 'react-native';
import { Card, Title, Paragraph, Button, Text, Avatar, Chip } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, API_ENDPOINTS, apiRequest, api } from '../config/api';

const HomeScreen = ({ navigation }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [recentTrips, setRecentTrips] = useState([]);

  useEffect(() => {
    loadUserData();
    fetchRecentActivity();
  }, []);

  const loadUserData = async () => {
    try {
      // Try to get cached user data
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      } else {
        // Set default user data for demo
        const defaultUser = {
          firstName: 'Demo',
          lastName: 'User',
          email: 'demo@mtaeasygo.com'
        };
        setUser(defaultUser);
        await AsyncStorage.setItem('user', JSON.stringify(defaultUser));
      }
      
      // Skip API calls for now to avoid 401 errors
      // TODO: Implement proper authentication flow
      console.log('Using cached/demo user data to avoid API errors');
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const fetchRecentActivity = async () => {
    try {
      // Skip API calls for now and use sample data to avoid 404 errors
      // TODO: Implement proper trip history endpoint
      console.log('Using sample trip data to avoid API errors');
      
      // Show realistic NYC transit sample data
      setRecentTrips([
        { id: 1, from: 'Times Square-42nd St', to: 'Union Square-14th St', time: '2 hours ago', duration: '15 min' },
        { id: 2, from: 'Brooklyn Bridge-City Hall', to: 'Grand Central-42nd St', time: 'Yesterday', duration: '22 min' },
        { id: 3, from: 'Atlantic Terminal', to: 'Penn Station', time: '2 days ago', duration: '35 min' },
        { id: 4, from: 'JFK Airport', to: 'Times Square-42nd St', time: '3 days ago', duration: '45 min' },
      ]);
    } catch (error) {
      console.error('Error setting recent activity:', error);
    }
  };

  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadUserData(), fetchRecentActivity()]);
    setRefreshing(false);
  };

  const handleQuickTrip = (from, to) => {
    navigation.navigate('Plan', { 
      screen: 'TripPlanner',
      params: { from, to }
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Welcome Header */}
      <Card style={styles.welcomeCard}>
        <Card.Content style={styles.welcomeContent}>
          <View style={styles.welcomeHeader}>
            <Avatar.Text 
              size={50} 
              label={user?.firstName?.charAt(0) || 'U'} 
              style={styles.avatar}
            />
            <View style={styles.welcomeText}>
              <Title style={styles.greeting}>
                {getGreeting()}, {user?.firstName || 'User'}!
              </Title>
              <Paragraph style={styles.subtitle}>
                Ready to explore NYC?
              </Paragraph>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Quick Actions */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>🚇 Quick Trip Planning</Title>
          <Paragraph style={styles.cardDescription}>
            Plan your journey with real-time MTA data
          </Paragraph>
          
          <View style={styles.quickTripButtons}>
            <Button
              mode="contained"
              onPress={() => handleQuickTrip('Union Square', 'Times Square')}
              style={styles.quickTripButton}
              contentStyle={styles.buttonContent}
            >
              Union Sq → Times Sq
            </Button>
            
            <Button
              mode="contained"
              onPress={() => handleQuickTrip('Brooklyn Bridge', 'Grand Central')}
              style={styles.quickTripButton}
              contentStyle={styles.buttonContent}
            >
              Brooklyn Bridge → Grand Central
            </Button>
          </View>

          <Button
            mode="outlined"
            onPress={() => navigation.navigate('Plan')}
            style={styles.customTripButton}
            contentStyle={styles.buttonContent}
          >
            Plan Custom Trip
          </Button>
        </Card.Content>
      </Card>

      {/* Service Status */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>🚨 Service Status</Title>
          <View style={styles.serviceStatus}>
            <Chip icon="check-circle" style={styles.statusChip}>4/5/6 - Good Service</Chip>
            <Chip icon="alert" style={[styles.statusChip, styles.delayChip]}>N/Q/R - Delays</Chip>
            <Chip icon="check-circle" style={styles.statusChip}>L - Good Service</Chip>
          </View>
          <Button
            mode="text"
            onPress={() => navigation.navigate('Alerts')}
            style={styles.viewAllButton}
          >
            View All Service Alerts
          </Button>
        </Card.Content>
      </Card>

      {/* OMNY Wallet */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>💳 OMNY Wallet</Title>
          <View style={styles.walletInfo}>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={styles.balanceAmount}>$12.50</Text>
          </View>
          <View style={styles.walletButtons}>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('Payments')}
              style={styles.walletButton}
              contentStyle={styles.buttonContent}
            >
              Add Funds
            </Button>
            <Button
              mode="outlined"
              onPress={() => navigation.navigate('Payments')}
              style={styles.walletButton}
              contentStyle={styles.buttonContent}
            >
              Transaction History
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* Recent Trips */}
      {recentTrips.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>🕒 Recent Trips</Title>
            {recentTrips.map((trip) => (
              <View key={trip.id} style={styles.recentTrip}>
                <View style={styles.tripRoute}>
                  <Text style={styles.tripText}>{trip.from} → {trip.to}</Text>
                  <View style={styles.tripMeta}>
                    <Text style={styles.tripTime}>{trip.time}</Text>
                    {trip.duration && (
                      <Text style={styles.tripDuration}> • {trip.duration}</Text>
                    )}
                  </View>
                </View>
                <Button
                  mode="text"
                  onPress={() => handleQuickTrip(trip.from, trip.to)}
                  compact
                >
                  Repeat
                </Button>
              </View>
            ))}
          </Card.Content>
        </Card>
      )}

      {/* Accessibility Quick Settings */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>♿ Accessibility</Title>
          <Paragraph style={styles.cardDescription}>
            Your accessibility preferences are active
          </Paragraph>
          <View style={styles.accessibilityChips}>
            <Chip icon="wheelchair-accessibility" style={styles.accessibilityChip}>
              Step-Free Routes
            </Chip>
            <Chip icon="eye" style={styles.accessibilityChip}>
              High Contrast
            </Chip>
          </View>
          <Button
            mode="text"
            onPress={() => navigation.navigate('Profile')}
            style={styles.viewAllButton}
          >
            Manage Preferences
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
  welcomeCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 4,
    borderRadius: 12,
    backgroundColor: '#1e293b',
  },
  welcomeContent: {
    padding: 20,
  },
  welcomeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: '#059669',
    marginRight: 16,
  },
  welcomeText: {
    flex: 1,
  },
  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#cbd5e1',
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
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 16,
  },
  quickTripButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  quickTripButton: {
    flex: 0.48,
    backgroundColor: '#059669',
  },
  customTripButton: {
    borderColor: '#059669',
  },
  buttonContent: {
    paddingVertical: 8,
  },
  serviceStatus: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  statusChip: {
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: '#dcfce7',
  },
  delayChip: {
    backgroundColor: '#fef3c7',
  },
  viewAllButton: {
    alignSelf: 'flex-start',
  },
  walletInfo: {
    alignItems: 'center',
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#059669',
  },
  walletButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  walletButton: {
    flex: 0.48,
  },
  recentTrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tripRoute: {
    flex: 1,
  },
  tripText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1e293b',
  },
  tripMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  tripTime: {
    fontSize: 12,
    color: '#64748b',
  },
  tripDuration: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '500',
  },
  accessibilityChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  accessibilityChip: {
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: '#e0f2fe',
  },
});

export default HomeScreen;
