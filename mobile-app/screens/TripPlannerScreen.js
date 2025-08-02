import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  FlatList,
  Keyboard,
  ScrollView,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import {
  TextInput,
  Button,
  Card,
  Chip,
  IconButton,
  Surface,
  Menu,
  Divider,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import NetInfo from '@react-native-community/netinfo';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../config/api';

// Helper function to get train line colors (duplicated here; can be extracted to utils)
const getTrainLineColor = (line) => {
  const colors = {
    '1': { backgroundColor: '#EE352E' }, // Red
    '2': { backgroundColor: '#EE352E' }, // Red
    '3': { backgroundColor: '#EE352E' }, // Red
    '4': { backgroundColor: '#00933C' }, // Green
    '5': { backgroundColor: '#00933C' }, // Green
    '6': { backgroundColor: '#00933C' }, // Green
    '7': { backgroundColor: '#B933AD' }, // Purple
    'A': { backgroundColor: '#0039A6' }, // Blue
    'B': { backgroundColor: '#FF6319' }, // Orange
    'C': { backgroundColor: '#0039A6' }, // Blue
    'D': { backgroundColor: '#FF6319' }, // Orange
    'E': { backgroundColor: '#0039A6' }, // Blue
    'F': { backgroundColor: '#FF6319' }, // Orange
    'G': { backgroundColor: '#6CBE45' }, // Light Green
    'J': { backgroundColor: '#996633' }, // Brown
    'L': { backgroundColor: '#A7A9AC' }, // Gray
    'M': { backgroundColor: '#FF6319' }, // Orange
    'N': { backgroundColor: '#FCCC0A' }, // Yellow
    'Q': { backgroundColor: '#FCCC0A' }, // Yellow
    'R': { backgroundColor: '#FCCC0A' }, // Yellow
    'W': { backgroundColor: '#FCCC0A' }, // Yellow
    'Z': { backgroundColor: '#996633' }, // Brown
  };
  return colors[line] || { backgroundColor: '#666666' }; // Default gray
};

function TripPlannerScreen({ navigation, route }) {
  const [from, setFrom] = useState(route?.params?.from || '');
  const [to, setTo] = useState(route?.params?.to || '');
  
  // Debug logging for Quick Trip parameters
  useEffect(() => {
    if (route?.params?.from || route?.params?.to) {
      console.log('🚇 Quick Trip params received:', {
        from: route.params.from,
        to: route.params.to
      });
    }
  }, [route?.params]);
  
  // Load trip history on component mount
  useEffect(() => {
    loadTripHistory();
  }, []);
  
  // Trip history management
  const loadTripHistory = async () => {
    try {
      const historyData = await AsyncStorage.getItem('tripHistory');
      if (historyData) {
        const history = JSON.parse(historyData);
        // Sort by count (most frequent first) and take top 5
        const sortedTrips = Object.entries(history)
          .map(([key, data], index) => ({
            id: index + 1,
            from: data.from,
            to: data.to,
            count: data.count,
            lastUsed: data.lastUsed
          }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);
        
        setFrequentTrips(sortedTrips);
        console.log('📊 Loaded trip history:', sortedTrips.length, 'frequent trips');
      } else {
        console.log('📊 No trip history found - new user');
      }
    } catch (error) {
      console.error('Error loading trip history:', error);
    }
  };

  const saveTripToHistory = async (fromLocation, toLocation) => {
    try {
      const tripKey = `${fromLocation}|${toLocation}`;
      const historyData = await AsyncStorage.getItem('tripHistory');
      const history = historyData ? JSON.parse(historyData) : {};
      
      if (history[tripKey]) {
        // Increment count for existing trip
        history[tripKey].count += 1;
        history[tripKey].lastUsed = new Date().toISOString();
      } else {
        // Add new trip
        history[tripKey] = {
          from: fromLocation,
          to: toLocation,
          count: 1,
          lastUsed: new Date().toISOString()
        };
      }
      
      await AsyncStorage.setItem('tripHistory', JSON.stringify(history));
      console.log('💾 Saved trip to history:', tripKey);
      
      // Reload frequent trips to update the dropdown
      await loadTripHistory();
    } catch (error) {
      console.error('Error saving trip to history:', error);
    }
  };

  // Handle selecting a frequent trip
  const handleFrequentTripSelect = (trip) => {
    console.log('🚇 Selected frequent trip:', trip);
    setFrom(trip.from);
    setTo(trip.to);
    setFrequentTripsMenuVisible(false);
  };
  
  const [selectedModes, setSelectedModes] = useState(['subway']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Smart trip suggestions state
  const [frequentTripsMenuVisible, setFrequentTripsMenuVisible] = useState(false);
  const [frequentTrips, setFrequentTrips] = useState([]);
  
  // 🔍 Autocomplete state
  const [fromSuggestions, setFromSuggestions] = useState([]);
  const [toSuggestions, setToSuggestions] = useState([]);
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  
  // Refs for input management and debouncing
  const fromInputRef = useRef(null);
  const toInputRef = useRef(null);
  const suggestionTimeoutRef = useRef(null);
  const [fromHeight, setFromHeight] = useState(RFValue(40)); // Initial height for input
  const [toHeight, setToHeight] = useState(RFValue(40));

  const transportModes = [
    { id: 'subway', label: 'Subway', icon: 'train' },
    { id: 'bus', label: 'Bus', icon: 'bus' },
    { id: 'walk', label: 'Walk', icon: 'walk' },
    { id: 'bike', label: 'Bike', icon: 'bike' },
  ];

  // Offline detection useEffect
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const wasOffline = isOffline;
      setIsOffline(!state.isConnected);
      
      if (!state.isConnected && !wasOffline) {
        Toast.show({
          type: 'info',
          text1: 'Offline Mode',
          text2: 'Using cached suggestions and fallback data',
          position: 'top'
        });
      } else if (state.isConnected && wasOffline) {
        Toast.show({
          type: 'success',
          text1: 'Back Online',
          text2: 'Real-time data available',
          position: 'top'
        });
      }
    });
    
    return unsubscribe;
  }, [isOffline]);

  const toggleMode = (modeId) => {
    setSelectedModes(prev => 
      prev.includes(modeId) 
        ? prev.filter(id => id !== modeId)
        : [...prev, modeId]
    );
  };

  // 🔍 PLACE SUGGESTIONS & AUTOCOMPLETE
  const fetchSuggestions = async (query, isFromField = true) => {
    if (!query || query.length < 2) {
      if (isFromField) {
        setFromSuggestions([]);
        setShowFromSuggestions(false);
      } else {
        setToSuggestions([]);
        setShowToSuggestions(false);
      }
      return;
    }

    // Clear existing timeout
    if (suggestionTimeoutRef.current) {
      clearTimeout(suggestionTimeoutRef.current);
    }

    // Debounce suggestions by 300ms
    suggestionTimeoutRef.current = setTimeout(async () => {
      setLoadingSuggestions(true);
      
      try {
        console.log(`Fetching suggestions for: ${query}`);
        
        // Call backend proxy which handles Google Places API with intelligent fallbacks
        const response = await api.get(
          `/trips/suggestions?q=${encodeURIComponent(query)}`
        );

        const suggestions = response.data.suggestions || [];
        console.log(`Received ${suggestions.length} suggestions from backend for "${query}"`);
        
        if (isFromField) {
          setFromSuggestions(suggestions);
          setShowFromSuggestions(suggestions.length > 0);
        } else {
          setToSuggestions(suggestions);
          setShowToSuggestions(suggestions.length > 0);
        }
        
      } catch (error) {
        console.error(`Suggestions error for "${query}": ${error.message}`);
        
        // Retry logic for all network errors (timeout, connection refused, network error, etc.)
        if (error.code === 'ECONNABORTED' || error.message.includes('timeout') || error.message.includes('Network Error') || error.message.includes('ECONNREFUSED') || !navigator.onLine) {
          console.log('Network error detected, trying fallback suggestions...');
          
          // Enhanced fallback suggestions for better partial matching
          const fallbackSuggestions = [
            { label: '775 Riverside Drive, New York, NY, USA', fullAddress: '775 Riverside Drive, Manhattan', lat: 40.834041, lon: -73.946123, type: 'address' },
            { label: 'Riverside Drive & W 157th St, New York, NY', fullAddress: 'Riverside Drive & W 157th Street', lat: 40.834041, lon: -73.946123, type: 'intersection' },
            { label: '157th St Subway Station (1 Train)', fullAddress: '157th Street Station, Manhattan', lat: 40.834041, lon: -73.940233, type: 'subway' },
            { label: 'Riverside Park, New York, NY', fullAddress: 'Riverside Park, Upper West Side', lat: 40.804358, lon: -73.967267, type: 'park' },
            { label: '68 Bradhurst Avenue, New York, NY', fullAddress: '68 Bradhurst Avenue, Harlem', lat: 40.8176, lon: -73.9442, type: 'address' },
            { label: 'Bradhurst Avenue & W 145th St, New York, NY', fullAddress: 'Bradhurst Avenue & W 145th Street', lat: 40.8176, lon: -73.9442, type: 'intersection' },
            { label: '145th St Subway Station (A/B/C/D)', fullAddress: '145th Street Station, Harlem', lat: 40.8176, lon: -73.9441, type: 'subway' },
            { label: 'Times Square-42nd Street, New York, NY', fullAddress: 'Times Square-42nd Street Station', lat: 40.758, lon: -73.9855, type: 'subway' },
            { label: 'Grand Central Terminal, New York, NY', fullAddress: 'Grand Central Terminal, Midtown', lat: 40.7527, lon: -73.9772, type: 'transit' },
            { label: 'Penn Station, New York, NY', fullAddress: 'Pennsylvania Station, Midtown', lat: 40.750, lon: -73.9934, type: 'transit' },
            { label: 'Union Square, New York, NY', fullAddress: 'Union Square-14th Street Station', lat: 40.7359, lon: -73.9911, type: 'subway' },
            { label: 'Brooklyn Bridge, New York, NY', fullAddress: 'Brooklyn Bridge, Lower Manhattan', lat: 40.7061, lon: -73.9969, type: 'landmark' },
            { label: 'Central Park, New York, NY', fullAddress: 'Central Park, Manhattan', lat: 40.7829, lon: -73.9654, type: 'park' },
            { label: 'JFK Airport, Queens, NY', fullAddress: 'John F. Kennedy International Airport', lat: 40.6413, lon: -73.7781, type: 'airport' },
            { label: 'LaGuardia Airport, Queens, NY', fullAddress: 'LaGuardia Airport, Queens', lat: 40.7769, lon: -73.8740, type: 'airport' }
          ].filter(place => {
            const queryLower = query.toLowerCase();
            const labelLower = place.label.toLowerCase();
            
            // Enhanced filter: allow shorter queries, partial word matches, fuzzy matching
            return labelLower.includes(queryLower) || 
                   place.label.split(' ').some(word => word.toLowerCase().startsWith(queryLower)) ||
                   place.fullAddress.toLowerCase().includes(queryLower) ||
                   (query.length > 2 && labelLower.replace(/[^a-z0-9]/g, '').includes(queryLower.replace(/[^a-z0-9]/g, '')));
          }).slice(0, 6);
          
          console.log('Setting fallback suggestions:', fallbackSuggestions.length, 'items');
          console.log('First suggestion:', fallbackSuggestions[0]?.label);
          
          if (isFromField) {
            setFromSuggestions(fallbackSuggestions);
            setShowFromSuggestions(fallbackSuggestions.length > 0);
            console.log('FROM suggestions set:', fallbackSuggestions.length, 'showFromSuggestions:', fallbackSuggestions.length > 0);
          } else {
            setToSuggestions(fallbackSuggestions);
            setShowToSuggestions(fallbackSuggestions.length > 0);
            console.log('TO suggestions set:', fallbackSuggestions.length, 'showToSuggestions:', fallbackSuggestions.length > 0);
          }
        } else {
          // Show error toast for non-timeout API failures
          Toast.show({
            type: 'error',
            text1: 'Suggestion Error',
            text2: 'Unable to fetch suggestions',
            position: 'top',
            visibilityTime: 2000
          });
          
          // Clear suggestions on error
          if (isFromField) {
            setFromSuggestions([]);
            setShowFromSuggestions(false);
          } else {
            setToSuggestions([]);
            setShowToSuggestions(false);
          }
        }
      } finally {
        setLoadingSuggestions(false);
      }
    }, 300); // 300ms debounce
  };

  const handleInputChange = (text, isFromField = true) => {
    console.log('Input changed:', text, 'for field:', isFromField ? 'FROM' : 'TO');
    
    if (isFromField) {
      setFrom(text);
    } else {
      setTo(text);
    }

    // Clear previous timeout
    if (suggestionTimeoutRef.current) {
      clearTimeout(suggestionTimeoutRef.current);
    }

    // Debounce suggestions fetching
    suggestionTimeoutRef.current = setTimeout(() => {
      console.log('Fetching suggestions for:', text);
      fetchSuggestions(text, isFromField);
    }, 300);
  };

  const selectSuggestion = (suggestion, isFromField = true) => {
    console.log('Selecting suggestion:', suggestion, 'for field:', isFromField ? 'FROM' : 'TO');
    
    // Handle different suggestion data structures
    const suggestionText = suggestion.label || suggestion.name || suggestion.address || suggestion;
    
    if (!suggestionText) {
      console.warn('No valid suggestion text found:', suggestion);
      return;
    }
    
    if (isFromField) {
      setFrom(suggestionText);
      setShowFromSuggestions(false);
      setFromSuggestions([]);
      console.log('Set FROM to:', suggestionText);
    } else {
      setTo(suggestionText);
      setShowToSuggestions(false);
      setToSuggestions([]);
      console.log('Set TO to:', suggestionText);
    }
    
    // Dismiss keyboard and hide suggestions
    Keyboard.dismiss();
  };

  const hideSuggestions = () => {
    setShowFromSuggestions(false);
    setShowToSuggestions(false);
  };

  const handleSearch = async () => {
    if (!from || !to) {
      Alert.alert('Error', 'Please enter both origin and destination');
      return;
    }

    if (selectedModes.length === 0) {
      Alert.alert('Error', 'Please select at least one transport mode');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('🚀 Starting trip planning request...');
      console.log('From:', from);
      console.log('To:', to);
      console.log('Modes:', selectedModes);
      
      // Call backend proxy
      const response = await api.get(`/trips/proxy-directions?origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(to)}&modes=${selectedModes.join(',')}`);
      
      console.log('✅ Received response:', response.status);
      console.log('Response data:', JSON.stringify(response.data, null, 2));

      if (!response.data || response.data.status !== 'OK') {
        console.error('❌ API response not OK:', response.data);
        throw new Error(response.data?.error_message || 'No routes found');
      }

      // Parse Google's response with human-readable names, schedules, and delays
      const parsedRoutes = response.data.routes.map((googleRoute) => {
        const legs = googleRoute.legs.flatMap((leg) => leg.steps.map((step) => ({
          mode: step.travel_mode.toLowerCase() === 'walking' ? 'walk' : (step.travel_mode === 'TRANSIT' ? 'subway' : step.travel_mode.toLowerCase()),
          from: step.travel_mode === 'TRANSIT' ? step.transit_details?.departure_stop?.name : (step.start_address || `${step.start_location?.lat ?? ''}, ${step.start_location?.lng ?? ''}`),
          to: step.travel_mode === 'TRANSIT' ? step.transit_details?.arrival_stop?.name : (step.end_address || `${step.end_location?.lat ?? ''}, ${step.end_location?.lng ?? ''}`),
          duration: Math.round(step.duration?.value / 60) || 0,
          walkTime: step.travel_mode === 'WALKING' ? Math.round(step.duration?.value / 60) || 0 : 0,
          rideTime: step.travel_mode === 'TRANSIT' ? Math.round(step.duration?.value / 60) || 0 : 0,
          distance: step.distance ? (step.distance.value / 1609).toFixed(1) : '0',
          trainLine: step.travel_mode === 'TRANSIT' ? step.transit_details?.line?.short_name || step.transit_details?.line?.name : null,
          departureTime: step.transit_details?.departure_time?.text || 'Now',
          arrivalTime: step.transit_details?.arrival_time?.text || '',
          headsign: step.transit_details?.headsign || 'Downtown',
          numStops: step.transit_details?.num_stops || 0,
          realTimeStatus: response.data.mtaDelays?.[step.transit_details?.line?.short_name]?.status || 'On Time',
          agency: step.travel_mode === 'TRANSIT' ? step.transit_details?.line?.agencies?.[0]?.name || 'MTA' : null,
          delay: response.data.mtaDelays?.[step.transit_details?.line?.short_name]?.delay || 0,
        })));

        return {
          duration: Math.round(googleRoute.legs.reduce((sum, leg) => sum + (leg.duration?.value || 0), 0) / 60),
          adjustedDuration: Math.round(googleRoute.legs.reduce((sum, leg) => sum + (leg.duration?.value || 0), 0) / 60),
          walkDistance: (googleRoute.legs.reduce((sum, leg) => sum + (leg.distance?.value || 0), 0) / 1609).toFixed(1),
          transfers: Math.max(0, googleRoute.legs.reduce((sum, leg) => sum + leg.steps.filter(step => step.travel_mode === 'TRANSIT').length, 0) - 1),
          status: 'Available',
          legs,
          totalWalk: legs.filter(leg => leg.mode === 'walk').reduce((sum, leg) => sum + leg.duration, 0),
          totalRide: legs.filter(leg => leg.mode === 'subway' || leg.mode === 'transit').reduce((sum, leg) => sum + leg.duration, 0),
        };
      });

      console.log('📍 Parsed routes:', parsedRoutes.length, 'routes found');
      console.log('First route sample:', JSON.stringify(parsedRoutes[0], null, 2));
      
      // Save successful trip to history for frequent trips dropdown
      await saveTripToHistory(from, to);
      
      // Navigate to the results screen with parsed routes
      console.log('🧭 Navigating to TripResults...');
      navigation.navigate('TripResults', { routes: parsedRoutes, from, to });
    } catch (error) {
      console.error('❌ Error planning trip:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        stack: error.stack
      });
      setError(`Failed to plan trip: ${error.message}`);
    } finally {
      console.log('🏁 Trip planning request completed');
      setLoading(false);
    }
  };

  const swapLocations = () => {
    const temp = from;
    setFrom(to);
    setTo(temp);
    hideSuggestions();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.contentView}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
        keyboardShouldPersistTaps='handled'
        showsVerticalScrollIndicator={true}
        // CHANGE: Removed onTouchStart={hideSuggestions} to avoid potential interference with scroll gestures.
        // Instead, we'll hide suggestions on input blur (added below) and keyboard dismiss.
      >
        {/* Frequent Trips Dropdown */}
        <Card style={styles.frequentTripsCard}>
          <Card.Content>
            <Menu
              visible={frequentTripsMenuVisible}
              onDismiss={() => setFrequentTripsMenuVisible(false)}
              anchor={
                <Button
                  mode="outlined"
                  onPress={() => setFrequentTripsMenuVisible(true)}
                  icon="history"
                  style={styles.frequentTripsButton}
                  contentStyle={styles.frequentTripsButtonContent}
                >
                  {frequentTrips.length > 0 ? `Frequent Trips (${frequentTrips.length})` : 'No Recent Trips'}
                </Button>
              }
            >
              {frequentTrips.map((trip, index) => (
                <Menu.Item
                  key={trip.id}
                  onPress={() => handleFrequentTripSelect(trip)}
                  title={`${trip.from} → ${trip.to}`}
                  leadingIcon={index === 0 ? "star" : "history"}
                  trailingIcon="chevron-right"
                  titleStyle={index === 0 ? styles.mostFrequentTrip : styles.frequentTripItem}
                />
              ))}
              {frequentTrips.length > 0 && <Divider />}
              <Menu.Item
                onPress={async () => {
                  setFrequentTripsMenuVisible(false);
                  try {
                    await AsyncStorage.removeItem('tripHistory');
                    setFrequentTrips([]);
                    console.log('🗑️ Trip history cleared');
                    Toast.show({
                      type: 'success',
                      text1: 'Trip history cleared',
                      text2: 'Your frequent trips have been reset'
                    });
                  } catch (error) {
                    console.error('Error clearing trip history:', error);
                  }
                }}
                title="Clear History"
                leadingIcon="delete-outline"
                titleStyle={styles.clearHistoryItem}
              />
            </Menu>
          </Card.Content>
        </Card>

        {/* Enhanced From/To Input Fields with Autocomplete */}
        <Card style={styles.inputCard}>
          <Card.Content>
            <View style={styles.inputContainer}>
              {/* FROM Input with Suggestions */}
              <View style={styles.inputWrapper}>
                <TextInput
                  ref={fromInputRef}
                  label="From"
                  value={from}
                  onChangeText={(text) => handleInputChange(text, true)}
                  onFocus={() => from.length >= 2 && setShowFromSuggestions(true)}
                  // CHANGE: Added onBlur to hide suggestions when focus leaves the input.
                  onBlur={hideSuggestions}
                  mode="outlined"
                  style={[styles.input, styles.inputText, { height: fromHeight }]}
                  left={<TextInput.Icon icon="map-marker" />}
                  right={
                    loadingSuggestions ? (
                      <TextInput.Icon icon={() => <ActivityIndicator size={16} />} />
                    ) : from.length > 0 ? (
                      <TextInput.Icon 
                        icon="close" 
                        onPress={() => {
                          setFrom('');
                          setShowFromSuggestions(false);
                        }} 
                      />
                    ) : null
                  }
                  multiline={true}
                  maxFontSizeMultiplier={1.2}
                  onContentSizeChange={(e) => setFromHeight(Math.min(e.nativeEvent.contentSize.height + 20, RFValue(100)))}
                />
                
                {/* FROM Suggestions Dropdown */}
                {(() => {
                  console.log('FROM UI Check - showFromSuggestions:', showFromSuggestions, 'fromSuggestions.length:', fromSuggestions.length);
                  return showFromSuggestions && fromSuggestions.length > 0;
                })() ? (
                  <Surface style={styles.suggestionsContainer} pointerEvents='box-none'>
                    <FlatList
                      data={fromSuggestions}
                      keyExtractor={(item, index) => `from-${index}`}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={styles.suggestionItem}
                          onPress={() => {
                            console.log('FROM suggestion tapped:', item.label);
                            selectSuggestion(item, true);
                          }}
                          activeOpacity={0.7}
                          accessible={true}
                          accessibilityRole="button"
                          accessibilityLabel={`Select ${item.label || item.name || 'location'} as starting point`}
                          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                          pointerEvents="auto"
                        >
                          <View style={styles.suggestionContent}>
                            <Text style={styles.suggestionLabel}>{item.label}</Text>
                            {item.fullAddress ? <Text style={styles.suggestionAddress}>{item.fullAddress}</Text> : null}
                          </View><View style={{justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4}}>
                            <Text style={{fontSize: RFValue(14)}}>›</Text>
                          </View>
                        </TouchableOpacity>
                      )}
                      style={styles.suggestionsList}
                      showsVerticalScrollIndicator={false}
                      nestedScrollEnabled={true}
                    />
                  </Surface>
                ) : null}
              </View>

              {/* Swap Button */}
              <IconButton
                icon="swap-vertical"
                size={24}
                onPress={swapLocations}
                style={styles.swapButton}
              />

              {/* TO Input with Suggestions */}
              <View style={styles.inputWrapper}>
                <TextInput
                  ref={toInputRef}
                  label="To"
                  value={to}
                  onChangeText={(text) => handleInputChange(text, false)}
                  onFocus={() => to.length >= 2 && setShowToSuggestions(true)}
                  // CHANGE: Added onBlur to hide suggestions when focus leaves the input.
                  onBlur={hideSuggestions}
                  mode="outlined"
                  style={[styles.input, styles.inputText, { height: toHeight }]}
                  left={<TextInput.Icon icon="map-marker-outline" />}
                  right={
                    loadingSuggestions ? (
                      <TextInput.Icon icon={() => <ActivityIndicator size={16} />} />
                    ) : to.length > 0 ? (
                      <TextInput.Icon 
                        icon="close" 
                        onPress={() => {
                          setTo('');
                          setShowToSuggestions(false);
                        }} 
                      />
                    ) : null
                  }
                  multiline={true}
                  maxFontSizeMultiplier={1.2}
                  onContentSizeChange={(e) => setToHeight(Math.min(e.nativeEvent.contentSize.height + 20, RFValue(100)))}
                />
                
                {/* TO Suggestions Dropdown */}
                {showToSuggestions && toSuggestions.length > 0 ? (
                  <Surface style={styles.suggestionsContainer} pointerEvents='box-none'>
                    <FlatList
                      data={toSuggestions}
                      keyExtractor={(item, index) => `to-${index}`}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={styles.suggestionItem}
                          onPress={() => {
                            console.log('TO suggestion tapped:', item.label);
                            selectSuggestion(item, false);
                          }}
                          activeOpacity={0.7}
                          accessible={true}
                          accessibilityRole="button"
                          accessibilityLabel={`Select ${item.label || item.name || 'location'} as destination`}
                          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                          pointerEvents="auto"
                        >
                          <View style={styles.suggestionContent}>
                            <Text style={styles.suggestionLabel}>{item.label}</Text>
                            {item.fullAddress ? <Text style={styles.suggestionAddress}>{item.fullAddress}</Text> : null}
                          </View><View style={{justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4}}>
                            <Text style={{fontSize: RFValue(14)}}>›</Text>
                          </View>
                        </TouchableOpacity>
                      )}
                      style={styles.suggestionsList}
                      showsVerticalScrollIndicator={false}
                      nestedScrollEnabled={true}
                    />
                  </Surface>
                ) : null}
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Transport Mode Selection */}
        <Card style={styles.inputCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Transport Modes</Text>
            <View style={styles.modeChips}>
              {transportModes.map((mode) => (
                <Chip
                  key={mode.id}
                  selected={selectedModes.includes(mode.id)}
                  onPress={() => toggleMode(mode.id)}
                  style={[
                    styles.modeChip,
                    selectedModes.includes(mode.id) ? styles.selectedModeChip : null
                  ]}
                  icon={mode.icon}
                >
                  {mode.label}
                </Chip>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* Search Button */}
        <Card style={styles.inputCard}>
          <Card.Content>
            <Button
              mode="contained"
              onPress={handleSearch}
              loading={loading}
              disabled={loading || !from || !to}
              style={styles.searchButton}
              icon="magnify"
            >
              {loading ? 'Planning Route...' : 'Plan Trip'}
            </Button>
          </Card.Content>
        </Card>

        {/* Error Display */}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* Quick Actions */}
        <Card style={styles.inputCard}>
          <Card.Content>
            <View style={styles.quickActions}>
              <Button
                mode="outlined"
                onPress={() => navigation.navigate('LiveBoards')}
                style={styles.quickActionButton}
                icon="train"
              >
                Live Boards
              </Button>
              <Button
                mode="outlined"
                onPress={() => navigation.navigate('Alerts')}
                style={styles.quickActionButton}
                icon="alert-outline"
              >
                Service Alerts
              </Button>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
      <Toast />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentView: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  routeContainer: {
    // CHANGE: Removed flex: 1 to allow the container to size based on content height,
    // enabling the parent ScrollView to handle scrolling properly when results exceed screen height.
    padding: 10,
  },
  frequentTripsCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 1,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
  },
  frequentTripsButton: {
    borderColor: '#3b82f6',
    borderWidth: 1,
  },
  frequentTripsButtonContent: {
    paddingVertical: 4,
  },
  mostFrequentTrip: {
    fontWeight: 'bold',
    color: '#1e40af',
  },
  frequentTripItem: {
    color: '#374151',
  },
  clearHistoryItem: {
    color: '#dc2626',
    fontSize: 14,
  },
  inputCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
    borderRadius: 12,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputWrapper: {
    position: 'relative',
    zIndex: 1000,
  },
  input: {
    marginBottom: 12,
  },
  inputText: {
    // CHANGE: Switched to RFValue for responsive scaling consistent with other fonts in your app.
    // Reduced to 12 (from 14) to prevent overflow on smaller devices; adjust up if too small.
    fontSize: RFValue(12),
  },
  swapButton: {
    alignSelf: 'center',
    marginVertical: 8,
  },
  // 🔍 AUTOCOMPLETE SUGGESTIONS STYLING
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    elevation: 8,
    boxShadow: '0px 2px 4px rgba(0,0,0,0.25)',
    maxHeight: 200,
    zIndex: 1001,
  },
  suggestionsList: {
    maxHeight: 200,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    backgroundColor: '#ffffff',
    minHeight: 48, // Ensure minimum touch target size
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionLabel: {
    fontSize: RFValue(14),
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 2,
  },
  suggestionAddress: {
    fontSize: RFValue(11),
    color: '#6b7280',
  },
  sectionTitle: {
    fontSize: RFValue(14),
    fontWeight: '600',
    marginBottom: 12,
    color: '#374151',
  },
  modeChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  modeChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  selectedModeChip: {
    backgroundColor: '#10b981',
  },
  searchButton: {
    marginTop: 8,
    backgroundColor: '#10b981',
  },
  routeCard: {
    margin: 16,
    marginTop: 8,
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  routeMode: {
    fontSize: RFValue(14),
    fontWeight: '600',
    color: '#1f2937',
    textTransform: 'capitalize',
  },
  routeTime: {
    fontSize: RFValue(16),
    fontWeight: 'bold',
    color: '#10b981',
  },
  routeDetails: {
    fontSize: RFValue(12),
    color: '#6b7280',
    marginBottom: 4,
  },
  routeStatus: {
    fontSize: RFValue(11),
    fontWeight: '500',
  },
  onTimeStatus: {
    color: '#10b981',
  },
  delayedStatus: {
    color: '#ef4444',
  },
  minorDelayStatus: {
    color: '#f59e0b',
  },
  errorText: {
    color: '#ef4444',
    textAlign: 'center',
    margin: 16,
    fontSize: 16,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  quickActionButton: {
    flex: 0.48,
    borderColor: '#059669',
  },
  // 🚇 DETAILED ROUTE DISPLAY STYLES
  routeSummary: {
    backgroundColor: '#f0f9ff',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#0ea5e9',
  },
  summaryText: {
    fontSize: 14,
    color: '#1e40af',
    marginBottom: 4,
    fontWeight: '500',
  },
  routeTimeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  transferInfo: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  walkInfo: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  availableStatus: {
    color: '#059669',
    fontWeight: 'bold',
  },
  routeLegs: {
    marginTop: 12,
  },
  routeLeg: {
    marginBottom: 8,
  },
  subwayLeg: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#059669',
  },
  trainLineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  trainLineBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trainLineText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  legStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: '#059669',
  },
  stationInfo: {
    fontSize: 16,
    marginBottom: 4,
  },
  fromStation: {
    fontWeight: '600',
    color: '#333',
  },
  arrow: {
    color: '#666',
    fontSize: 14,
  },
  toStation: {
    fontWeight: '600',
    color: '#333',
  },
  legDuration: {
    fontSize: 12,
    color: '#666',
  },
  legSummary: {
    fontSize: 16,
    color: '#333',
    marginBottom: 4,
  },
  routeTimeline: {
    flexDirection: 'column',
    padding: 10,
  },
  timelineStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
    position: 'relative',
  },
  timelineIcon: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 12,
  },
  trainBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EE352E', // Default red for subway
  },
  trainBadgeText: {
    fontWeight: 'bold',
    color: '#fff',
    fontSize: 14,
  },
  timelineContent: {
    flex: 1,
    paddingTop: 2,
  },
  stepTime: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  stepSummary: {
    fontSize: 16,
    color: '#333',
    marginBottom: 4,
    lineHeight: 20,
  },
  stepStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  onTimeStatus: {
    color: '#059669', // Green for on time
  },
  departedStatus: {
    color: '#666', // Gray for departed
  },
  timelineLine: {
    position: 'absolute',
    left: 20,
    top: 40,
    bottom: -15,
    width: 2,
    backgroundColor: '#ddd',
  },
  walkLeg: {
    backgroundColor: '#f0f8f0',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#22c55e',
  },
  walkIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  walkEmoji: {
    fontSize: 20,
  },
  walkLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22c55e',
  },
  walkRoute: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  otherLeg: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#666',
  },
  legMode: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  legRoute: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  transferIndicator: {
    alignItems: 'center',
    marginVertical: 8,
  },
  transferText: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#fff3cd',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },
});

export default TripPlannerScreen;