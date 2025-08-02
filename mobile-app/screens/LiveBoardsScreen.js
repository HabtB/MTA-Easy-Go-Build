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
  Divider,
  Searchbar
} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LiveBoardsScreen = ({ navigation }) => {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStation, setSelectedStation] = useState(null);

  useEffect(() => {
    loadNearbyStations();
  }, []);

  const loadNearbyStations = async () => {
    setLoading(true);
    try {
      // Mock nearby stations data - in real app, this would use location services
      const mockStations = [
        {
          id: 1,
          name: 'Union Square - 14th St',
          lines: ['4', '5', '6', 'L', 'N', 'Q', 'R', 'W'],
          distance: '0.1 mi',
          arrivals: [
            { line: '4', direction: 'Uptown', time: '2 min', status: 'On Time' },
            { line: '6', direction: 'Uptown', time: '4 min', status: 'On Time' },
            { line: 'L', direction: 'Brooklyn', time: '6 min', status: 'Delayed' },
            { line: 'N', direction: 'Queens', time: '8 min', status: 'On Time' },
          ]
        },
        {
          id: 2,
          name: 'Times Square - 42nd St',
          lines: ['1', '2', '3', '7', 'N', 'Q', 'R', 'W', 'S'],
          distance: '0.3 mi',
          arrivals: [
            { line: '1', direction: 'Uptown', time: '1 min', status: 'Approaching' },
            { line: '7', direction: 'Queens', time: '3 min', status: 'On Time' },
            { line: 'N', direction: 'Brooklyn', time: '5 min', status: 'On Time' },
            { line: 'R', direction: 'Brooklyn', time: '7 min', status: 'On Time' },
          ]
        },
        {
          id: 3,
          name: 'Grand Central - 42nd St',
          lines: ['4', '5', '6', '7'],
          distance: '0.5 mi',
          arrivals: [
            { line: '4', direction: 'Uptown', time: '2 min', status: 'On Time' },
            { line: '5', direction: 'Uptown', time: '4 min', status: 'On Time' },
            { line: '6', direction: 'Downtown', time: '3 min', status: 'On Time' },
            { line: '7', direction: 'Queens', time: '6 min', status: 'On Time' },
          ]
        },
        {
          id: 4,
          name: 'Brooklyn Bridge - City Hall',
          lines: ['4', '5', '6'],
          distance: '0.7 mi',
          arrivals: [
            { line: '4', direction: 'Brooklyn', time: '3 min', status: 'On Time' },
            { line: '5', direction: 'Brooklyn', time: '5 min', status: 'On Time' },
            { line: '6', direction: 'Brooklyn', time: '8 min', status: 'Delayed' },
          ]
        }
      ];

      setStations(mockStations);
    } catch (error) {
      console.error('Error loading stations:', error);
      Alert.alert('Error', 'Failed to load station information');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNearbyStations();
    setRefreshing(false);
  };

  const filteredStations = stations.filter(station =>
    station.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'on time':
        return '#059669';
      case 'approaching':
        return '#0891b2';
      case 'delayed':
        return '#dc2626';
      default:
        return '#6b7280';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'on time':
        return 'check-circle';
      case 'approaching':
        return 'train';
      case 'delayed':
        return 'alert-circle';
      default:
        return 'help-circle';
    }
  };

  const getLineColor = (line) => {
    // NYC MTA line colors (simplified)
    const lineColors = {
      '1': '#ee352e', '2': '#ee352e', '3': '#ee352e',
      '4': '#00933c', '5': '#00933c', '6': '#00933c',
      '7': '#b933ad',
      'L': '#a7a9ac',
      'N': '#fccc0a', 'Q': '#fccc0a', 'R': '#fccc0a', 'W': '#fccc0a',
      'S': '#808183'
    };
    return lineColors[line] || '#6b7280';
  };

  const renderStationDetails = (station) => (
    <Card style={styles.stationCard} key={station.id}>
      <Card.Content>
        <View style={styles.stationHeader}>
          <View style={styles.stationInfo}>
            <Title style={styles.stationName}>{station.name}</Title>
            <Text style={styles.stationDistance}>{station.distance} away</Text>
          </View>
          <Button
            mode="text"
            onPress={() => {
              navigation.navigate('Plan', {
                screen: 'TripPlanner',
                params: { to: station.name }
              });
            }}
            compact
          >
            Directions
          </Button>
        </View>

        <View style={styles.linesContainer}>
          {station.lines.map((line) => (
            <Chip
              key={line}
              style={[styles.lineChip, { backgroundColor: getLineColor(line) }]}
              textStyle={styles.lineChipText}
              compact
            >
              {line}
            </Chip>
          ))}
        </View>

        <View style={styles.arrivalsContainer}>
          <Text style={styles.arrivalsTitle}>Next Arrivals:</Text>
          {station.arrivals.map((arrival, index) => (
            <View key={index} style={styles.arrivalItem}>
              <View style={styles.arrivalLeft}>
                <Chip
                  style={[styles.arrivalLineChip, { backgroundColor: getLineColor(arrival.line) }]}
                  textStyle={styles.lineChipText}
                  compact
                >
                  {arrival.line}
                </Chip>
                <Text style={styles.arrivalDirection}>{arrival.direction}</Text>
              </View>
              <View style={styles.arrivalRight}>
                <Text style={styles.arrivalTime}>{arrival.time}</Text>
                <View style={styles.arrivalStatus}>
                  <List.Icon
                    icon={getStatusIcon(arrival.status)}
                    color={getStatusColor(arrival.status)}
                    size={16}
                  />
                  <Text style={[
                    styles.arrivalStatusText,
                    { color: getStatusColor(arrival.status) }
                  ]}>
                    {arrival.status}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <Searchbar
        placeholder="Search stations..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchBar}
        icon="map-marker"
      />

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Location Header */}
        <Card style={styles.headerCard}>
          <Card.Content>
            <Title style={styles.headerTitle}>📍 Nearby Stations</Title>
            <Text style={styles.headerSubtitle}>
              Real-time arrivals for stations near you
            </Text>
            <Button
              mode="text"
              onPress={() => Alert.alert('Location', 'Location services feature coming soon!')}
              style={styles.locationButton}
              icon="crosshairs-gps"
            >
              Update Location
            </Button>
          </Card.Content>
        </Card>

        {/* Loading State */}
        {loading ? (
          <Card style={styles.card}>
            <Card.Content style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#059669" />
              <Text style={styles.loadingText}>Loading live station data...</Text>
            </Card.Content>
          </Card>
        ) : (
          <>
            {/* Station List */}
            {filteredStations.length > 0 ? (
              filteredStations.map(renderStationDetails)
            ) : (
              <Card style={styles.card}>
                <Card.Content>
                  <Text style={styles.noStationsText}>
                    {searchQuery ? 
                      `No stations found matching "${searchQuery}"` : 
                      'No nearby stations found'
                    }
                  </Text>
                </Card.Content>
              </Card>
            )}
          </>
        )}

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
                onPress={() => navigation.navigate('Alerts')}
                style={styles.quickActionButton}
                icon="alert"
              >
                Service Alerts
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Data Source Info */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>ℹ️ About Live Data</Title>
            <Text style={styles.infoText}>
              Live arrival times are provided by the MTA's real-time data feeds. 
              Times are estimates and may vary due to service conditions.
            </Text>
            <Text style={styles.lastUpdated}>
              Last updated: {new Date().toLocaleTimeString()}
            </Text>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
};

const API_BASE_URL = 'http://192.168.1.134:3000/api/v1';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchBar: {
    margin: 16,
    elevation: 2,
  },
  scrollView: {
    flex: 1,
  },
  headerCard: {
    margin: 16,
    marginTop: 8,
    elevation: 4,
    borderRadius: 12,
    backgroundColor: '#1e293b',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#cbd5e1',
    marginBottom: 12,
  },
  locationButton: {
    alignSelf: 'flex-start',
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
  stationCard: {
    margin: 16,
    marginTop: 8,
    elevation: 2,
    borderRadius: 12,
  },
  stationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  stationInfo: {
    flex: 1,
  },
  stationName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  stationDistance: {
    fontSize: 14,
    color: '#6b7280',
  },
  linesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  lineChip: {
    marginRight: 6,
    marginBottom: 6,
  },
  lineChipText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  arrivalsContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 16,
  },
  arrivalsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  arrivalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  arrivalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  arrivalLineChip: {
    marginRight: 12,
  },
  arrivalDirection: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  arrivalRight: {
    alignItems: 'flex-end',
  },
  arrivalTime: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  arrivalStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrivalStatusText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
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
  noStationsText: {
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
  infoText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 8,
  },
  lastUpdated: {
    fontSize: 12,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
});

export default LiveBoardsScreen;
