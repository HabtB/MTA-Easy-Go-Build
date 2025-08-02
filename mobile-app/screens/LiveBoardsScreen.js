import React, { useState, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  RefreshControl, 
  Alert, 
  FlatList
} from 'react-native';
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
import * as Location from 'expo-location';
import { api } from '../config/api';

const LiveBoardsScreen = ({ navigation }) => {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredStations, setFilteredStations] = useState([]);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [selectedStation, setSelectedStation] = useState(null);

  useEffect(() => {
    checkLocationPermission();
    loadNearbyStations();
  }, []);

  const checkLocationPermission = async () => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status === 'granted') {
        setLocationEnabled(true);
        console.log('📍 Location permission already granted');
      } else {
        console.log('📍 Location permission not granted, will use default stations');
        setLocationEnabled(false);
      }
    } catch (error) {
      console.error('Error checking location permission:', error);
      setLocationEnabled(false);
    }
  };

  const requestLocationPermission = async () => {
    try {
      setLocationLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status === 'granted') {
        setLocationEnabled(true);
        console.log('📍 Location permission granted');
        await getCurrentLocation();
      } else {
        Alert.alert(
          'Location Permission',
          'Location access is needed to find nearby subway stations. You can still browse stations manually.',
          [{ text: 'OK' }]
        );
        setLocationEnabled(false);
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
      Alert.alert('Error', 'Failed to request location permission');
      setLocationEnabled(false);
    } finally {
      setLocationLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      console.log('📍 Getting current location...');
      
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeout: 10000,
      });
      
      const { latitude, longitude } = location.coords;
      setUserLocation({ lat: latitude, lng: longitude });
      console.log(`📍 Location found: ${latitude}, ${longitude}`);
      
      // Load nearby stations based on current location
      await loadNearbyStations(latitude, longitude);
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert(
        'Location Error',
        'Could not get your current location. Loading default stations instead.',
        [{ text: 'OK' }]
      );
      // Fallback to default stations
      await loadNearbyStations();
    } finally {
      setLocationLoading(false);
    }
  };

  const loadNearbyStations = async (lat = null, lng = null) => {
    setLoading(true);
    try {
      if (lat && lng) {
        console.log(`🚇 Loading nearby stations for location: ${lat}, ${lng}`);
        
        // Use location-based API endpoint
        const response = await api.get(`/trips/nearby-stations?lat=${lat}&lng=${lng}&radius=2000`);
        const nearbyData = response.data;
        
        if (nearbyData.error) {
          console.warn('Backend returned error:', nearbyData.error);
          await loadDefaultStations();
        } else {
          // Transform backend data to match frontend expectations
          const transformedStations = nearbyData.stations.map((station, index) => ({
            id: index + 1,
            name: station.name,
            stationId: station.id,
            lines: station.lines || [],
            distance: station.distanceText,
            coordinates: station.coordinates,
            arrivals: station.arrivals.map(arrival => ({
              line: arrival.line,
              direction: arrival.direction,
              time: `${arrival.minutes} min`,
              status: arrival.status
            }))
          }));
          
          setStations(transformedStations);
          console.log('✅ Loaded', transformedStations.length, 'nearby stations with live data');
        }
      } else {
        // Load default popular stations
        await loadDefaultStations();
      }
    } catch (error) {
      console.error('Error loading stations:', error);
      Alert.alert('Error', 'Failed to load station information');
      await loadDefaultStations();
    } finally {
      setLoading(false);
    }
  };

  const loadDefaultStations = async () => {
    try {
      console.log('🚇 Loading default station data...');
      
      // Load data for popular NYC stations from backend
      const stationIds = ['Union-Sq', 'Times-Sq', 'Grand-Central'];
      const stationPromises = stationIds.map(async (stationId, index) => {
        try {
          const response = await api.get(`/trips/live-boards?station=${stationId}`);
          const stationData = response.data;
          
          return {
            id: index + 1,
            name: stationData.station,
            stationId: stationData.stationId,
            lines: stationData.lines || [],
            distance: 'Popular station',
            coordinates: stationData.coordinates,
            arrivals: stationData.arrivals.map(arrival => ({
              line: arrival.line,
              direction: arrival.direction,
              time: `${arrival.minutes} min`,
              status: arrival.status
            }))
          };
        } catch (error) {
          console.error(`Error loading station ${stationId}:`, error);
          return null;
        }
      });
      
      const stationResults = await Promise.all(stationPromises);
      const validStations = stationResults.filter(station => station !== null);
      
      setStations(validStations);
      console.log('✅ Loaded', validStations.length, 'default stations with live data');
    } catch (error) {
      console.error('Error loading default stations:', error);
      setStations([]);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (userLocation) {
      await loadNearbyStations(userLocation.lat, userLocation.lng);
    } else {
      await loadNearbyStations();
    }
    setRefreshing(false);
  };

  // Filter stations based on search query
  useEffect(() => {
    const filtered = stations.filter(station =>
      station.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredStations(filtered);
  }, [stations, searchQuery]);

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
            <View style={styles.locationButtonsContainer}>
              <Button
                mode="text"
                onPress={locationEnabled ? getCurrentLocation : requestLocationPermission}
                style={styles.locationButton}
                icon={locationEnabled ? "crosshairs-gps" : "map-marker-outline"}
                loading={locationLoading}
                disabled={locationLoading}
              >
                {locationLoading ? 'Getting Location...' : locationEnabled ? 'Update Location' : 'Enable Location'}
              </Button>
              
              {/* Testing button for simulator */}
              <Button
                mode="outlined"
                onPress={() => loadNearbyStations(40.7589545, -73.9851615)} // Times Square coordinates
                style={styles.testLocationButton}
                icon="map-marker"
                compact
              >
                Test NYC Location
              </Button>
            </View>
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
  locationButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  locationButton: {
    flex: 1,
    minWidth: 120,
  },
  testLocationButton: {
    borderColor: '#059669',
    borderWidth: 1,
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
