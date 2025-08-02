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
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import Toast from 'react-native-toast-message';
import axios from 'axios';
import { API_BASE_URL, API_ENDPOINTS, apiRequest, api, GOOGLE_API_KEY } from '../config/api';

// NYC Subway line color mapping (consistent with TripResultsScreen)
const getTrainLineColor = (line) => {
  const colorMap = {
    // Red Lines
    '1': '#EE352E', '2': '#EE352E', '3': '#EE352E',
    // Green Lines  
    '4': '#00933C', '5': '#00933C', '6': '#00933C', '6X': '#00933C',
    // Purple Lines
    '7': '#B933AD', '7X': '#B933AD',
    // Blue Lines
    'A': '#0039A6', 'C': '#0039A6', 'E': '#0039A6',
    // Orange Lines
    'B': '#FF6319', 'D': '#FF6319', 'F': '#FF6319', 'M': '#FF6319',
    // Light Blue Lines
    'N': '#00ADD0', 'Q': '#00ADD0', 'R': '#00ADD0', 'W': '#00ADD0',
    // Brown Lines
    'J': '#996633', 'Z': '#996633',
    // Gray Lines
    'L': '#A7A9AC',
    // Light Green
    'G': '#6CBE45',
  };
  
  return colorMap[line?.toUpperCase()] || '#A7A9AC'; // Return color string directly
};

function TripPlannerScreen({ navigation, route }) {
  const [from, setFrom] = useState(route?.params?.from || '');
  const [to, setTo] = useState(route?.params?.to || '');
  const [selectedModes, setSelectedModes] = useState(['subway']);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Autocomplete state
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

  const transportModes = [
    { id: 'subway', label: 'Subway', icon: 'train' },
    { id: 'bus', label: 'Bus', icon: 'bus' },
    { id: 'walk', label: 'Walk', icon: 'walk' },
    { id: 'bike', label: 'Bike', icon: 'bicycle' },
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

  // PLACE SUGGESTIONS & AUTOCOMPLETE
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

    try {
      setLoadingSuggestions(true);
      console.log(`Fetching suggestions for: ${query}`);
      
      // Clear previous timeout
      if (suggestionTimeoutRef.current) {
        clearTimeout(suggestionTimeoutRef.current);
      }
      
      // Debounce the API call
      suggestionTimeoutRef.current = setTimeout(async () => {
        try {
          const response = await api.get(`/trips/suggestions?q=${encodeURIComponent(query)}`);
          console.log(`Received ${response.data.length} suggestions from backend for "${query}"`);
          
          if (isFromField) {
            setFromSuggestions(response.data || []);
            setShowFromSuggestions(true);
          } else {
            setToSuggestions(response.data || []);
            setShowToSuggestions(true);
          }
        } catch (error) {
          console.error('Error fetching suggestions:', error);
          // Fallback to cached or default suggestions
          const fallbackSuggestions = [
            { label: query, fullAddress: query, place_id: `fallback_${Date.now()}` }
          ];
          
          if (isFromField) {
            setFromSuggestions(fallbackSuggestions);
            setShowFromSuggestions(true);
          } else {
            setToSuggestions(fallbackSuggestions);
            setShowToSuggestions(true);
          }
        } finally {
          setLoadingSuggestions(false);
        }
      }, 300); // 300ms debounce
      
    } catch (error) {
      console.error('Error in fetchSuggestions:', error);
      setLoadingSuggestions(false);
    }
  };

  const handleInputChange = (text, isFromField = true) => {
    console.log(`Input changed: ${text} for field: ${isFromField ? 'FROM' : 'TO'}`);
    
    if (isFromField) {
      setFrom(text);
    } else {
      setTo(text);
    }
    
    // Fetch suggestions if text is long enough
    if (text.length >= 2) {
      fetchSuggestions(text, isFromField);
    } else {
      // Hide suggestions if text is too short
      if (isFromField) {
        setShowFromSuggestions(false);
      } else {
        setShowToSuggestions(false);
      }
    }
  };

  const selectSuggestion = (suggestion, isFromField = true) => {
    console.log(`Selecting suggestion: ${JSON.stringify(suggestion)} for field: ${isFromField ? 'FROM' : 'TO'}`);
    
    if (isFromField) {
      setFrom(suggestion.fullAddress || suggestion.label);
      console.log(`Set FROM to: ${suggestion.fullAddress || suggestion.label}`);
      setShowFromSuggestions(false);
    } else {
      setTo(suggestion.fullAddress || suggestion.label);
      console.log(`Set TO to: ${suggestion.fullAddress || suggestion.label}`);
      setShowToSuggestions(false);
    }
  };

  const hideSuggestions = () => {
    setShowFromSuggestions(false);
    setShowToSuggestions(false);
  };

  const handleSearch = async () => {
    if (!from.trim() || !to.trim()) {
      Alert.alert('Missing Information', 'Please enter both starting point and destination.');
      return;
    }

    if (selectedModes.length === 0) {
      Alert.alert('No Transport Mode', 'Please select at least one transport mode.');
      return;
    }

    setLoading(true);
    setError('');
    hideSuggestions();
    Keyboard.dismiss();

    try {
      const modes = selectedModes.join(',');
      const response = await api.get(`/trips/proxy-directions?origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(to)}&modes=${modes}`);
      
      if (response.data.status !== 'OK') {
        throw new Error(response.data.error_message || 'Failed to get directions');
      }

      const parsedRoutes = response.data.routes.map(route => ({
        ...route,
        legs: route.legs.map(leg => ({
          ...leg,
          trainLine: leg.trainLine || leg.route_short_name || 'Unknown'
        }))
      }));

      console.log(`🧭 Navigating to TripResults with ${parsedRoutes.length} routes`);
      navigation.navigate('TripResults', { routes: parsedRoutes, from, to });
      
    } catch (error) {
      console.error('Error planning trip:', error);
      setError('Failed to plan trip. Please try again.');
      
      Toast.show({
        type: 'error',
        text1: 'Trip Planning Failed',
        text2: error.message || 'Please check your connection and try again',
        position: 'top'
      });
    } finally {
      setLoading(false);
    }
  };

  const swapLocations = () => {
    const temp = from;
    setFrom(to);
    setTo(temp);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitle}>
            <Ionicons name="map" size={20} color="#2563eb" />
            <Text style={styles.headerTitleText}>Plan Your Trip</Text>
          </View>
          {isOffline && (
            <View style={styles.offlineIndicator}>
              <Ionicons name="cloud-offline" size={14} color="#ef4444" />
              <Text style={styles.offlineText}>Offline</Text>
            </View>
          )}
        </View>

        {/* Input Section */}
        <View style={styles.inputSection}>
          {/* FROM Input */}
          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>From</Text>
            <View style={styles.inputFieldContainer}>
              <Ionicons name="location-outline" size={16} color="#6b7280" style={styles.inputIcon} />
              <TextInput
                ref={fromInputRef}
                value={from}
                onChangeText={(text) => handleInputChange(text, true)}
                onFocus={() => from.length >= 2 && setShowFromSuggestions(true)}
                style={styles.textInput}
                placeholder="Enter starting location"
                placeholderTextColor="#9ca3af"
              />
              {loadingSuggestions ? (
                <ActivityIndicator size={16} color="#6b7280" />
              ) : from.length > 0 ? (
                <TouchableOpacity 
                  onPress={() => {
                    setFrom('');
                    setShowFromSuggestions(false);
                  }}
                  style={styles.clearButton}
                >
                  <Ionicons name="close-circle" size={16} color="#6b7280" />
                </TouchableOpacity>
              ) : null}
            </View>
            
            {/* FROM Suggestions */}
            {showFromSuggestions && fromSuggestions.length > 0 && (
              <View style={styles.suggestionsContainer}>
                <FlatList
                  data={fromSuggestions}
                  keyExtractor={(item, index) => `from-${index}`}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.suggestionItem}
                      onPress={() => selectSuggestion(item, true)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.suggestionContent}>
                        <Text style={styles.suggestionLabel}>{item.label}</Text>
                        {item.fullAddress && <Text style={styles.suggestionAddress}>{item.fullAddress}</Text>}
                      </View>
                      <Ionicons name="chevron-forward" size={14} color="#9ca3af" />
                    </TouchableOpacity>
                  )}
                  style={styles.suggestionsList}
                  showsVerticalScrollIndicator={false}
                  nestedScrollEnabled={true}
                />
              </View>
            )}
          </View>

          {/* Swap Button */}
          <TouchableOpacity onPress={swapLocations} style={styles.swapButton}>
            <Ionicons name="swap-vertical" size={20} color="#6b7280" />
          </TouchableOpacity>

          {/* TO Input */}
          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>To</Text>
            <View style={styles.inputFieldContainer}>
              <Ionicons name="location-outline" size={16} color="#6b7280" style={styles.inputIcon} />
              <TextInput
                ref={toInputRef}
                value={to}
                onChangeText={(text) => handleInputChange(text, false)}
                onFocus={() => to.length >= 2 && setShowToSuggestions(true)}
                style={styles.textInput}
                placeholder="Enter destination"
                placeholderTextColor="#9ca3af"
              />
              {loadingSuggestions ? (
                <ActivityIndicator size={16} color="#6b7280" />
              ) : to.length > 0 ? (
                <TouchableOpacity 
                  onPress={() => {
                    setTo('');
                    setShowToSuggestions(false);
                  }}
                  style={styles.clearButton}
                >
                  <Ionicons name="close-circle" size={16} color="#6b7280" />
                </TouchableOpacity>
              ) : null}
            </View>
            
            {/* TO Suggestions */}
            {showToSuggestions && toSuggestions.length > 0 && (
              <View style={styles.suggestionsContainer}>
                <FlatList
                  data={toSuggestions}
                  keyExtractor={(item, index) => `to-${index}`}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.suggestionItem}
                      onPress={() => selectSuggestion(item, false)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.suggestionContent}>
                        <Text style={styles.suggestionLabel}>{item.label}</Text>
                        {item.fullAddress && <Text style={styles.suggestionAddress}>{item.fullAddress}</Text>}
                      </View>
                      <Ionicons name="chevron-forward" size={14} color="#9ca3af" />
                    </TouchableOpacity>
                  )}
                  style={styles.suggestionsList}
                  showsVerticalScrollIndicator={false}
                  nestedScrollEnabled={true}
                />
              </View>
            )}
          </View>
        </View>

        {/* Transport Modes */}
        <View style={styles.modesSection}>
          <Text style={styles.sectionTitle}>Transport Modes</Text>
          <View style={styles.modesContainer}>
            {transportModes.map((mode) => (
              <TouchableOpacity
                key={mode.id}
                style={[
                  styles.modeChip,
                  selectedModes.includes(mode.id) && styles.modeChipSelected
                ]}
                onPress={() => toggleMode(mode.id)}
              >
                <Ionicons 
                  name={mode.icon} 
                  size={16} 
                  color={selectedModes.includes(mode.id) ? '#ffffff' : '#6b7280'} 
                />
                <Text style={[
                  styles.modeChipText,
                  selectedModes.includes(mode.id) && styles.modeChipTextSelected
                ]}>
                  {mode.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Search Button */}
        <TouchableOpacity
          style={[styles.searchButton, loading && styles.searchButtonDisabled]}
          onPress={handleSearch}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size={20} color="#ffffff" />
          ) : (
            <Ionicons name="search" size={20} color="#ffffff" />
          )}
          <Text style={styles.searchButtonText}>
            {loading ? 'Planning Trip...' : 'Plan Trip'}
          </Text>
        </TouchableOpacity>

        {/* Error Message */}
        {error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={20} color="#ef4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  
  // Header Styles
  header: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginLeft: 8,
  },
  offlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  offlineText: {
    fontSize: 12,
    color: '#ef4444',
    marginLeft: 4,
    fontWeight: '500',
  },
  
  // Input Section Styles
  inputSection: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputWrapper: {
    marginBottom: 16,
    position: 'relative',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  inputFieldContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#1f2937',
    padding: 0, // Remove default padding
  },
  clearButton: {
    marginLeft: 8,
  },
  
  // Suggestions Styles
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderRadius: 8,
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1000,
    maxHeight: 200,
  },
  suggestionsList: {
    maxHeight: 200,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 2,
  },
  suggestionAddress: {
    fontSize: 12,
    color: '#6b7280',
  },
  
  // Swap Button Styles
  swapButton: {
    alignSelf: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    padding: 8,
    marginVertical: 8,
  },
  
  // Transport Modes Styles
  modesSection: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  modesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  modeChipSelected: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  modeChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
    marginLeft: 6,
  },
  modeChipTextSelected: {
    color: '#ffffff',
  },
  
  // Search Button Styles
  searchButton: {
    backgroundColor: '#2563eb',
    marginHorizontal: 16,
    marginTop: 24,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  searchButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: 8,
  },
  
  // Error Styles
  errorContainer: {
    backgroundColor: '#fef2f2',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
  },
  errorText: {
    fontSize: 14,
    color: '#dc2626',
    marginLeft: 8,
    flex: 1,
  },
});

export default TripPlannerScreen;
