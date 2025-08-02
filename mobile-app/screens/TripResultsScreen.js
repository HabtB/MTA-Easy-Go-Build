import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Helper function to get train line colors
const getTrainLineColor = (line) => {
  const colors = {
    '1': '#EE352E', '2': '#EE352E', '3': '#EE352E',
    '4': '#00933C', '5': '#00933C', '6': '#00933C', '6X': '#00933C',
    '7': '#B933AD', '7X': '#B933AD',
    'A': '#0039A6', 'C': '#0039A6', 'E': '#0039A6',
    'B': '#FF6319', 'D': '#FF6319', 'F': '#FF6319', 'M': '#FF6319',
    'N': '#00ADD0', 'Q': '#00ADD0', 'R': '#00ADD0', 'W': '#00ADD0',
    'J': '#996633', 'Z': '#996633',
    'L': '#A7A9AC',
    'N/Q/R/W': '#FCCC0A',
    'default': '#A7A9AC'
  };
  return colors[line.toUpperCase()] || colors['default'];
};

const getTextColorForBackground = (bgColor) => {
  const darkColors = ['#0039A6', '#996633', '#A7A9AC', '#00933C', '#B933AD'];
  return darkColors.includes(bgColor) ? '#ffffff' : '#000000';
};

// Helper function to extract human-readable station names
const getStationName = (stationData) => {
  if (!stationData) return 'Unknown Station';
  
  // Handle object data (common with API responses)
  if (typeof stationData === 'object') {
    // Try common object properties
    if (stationData.text) return stationData.text;
    if (stationData.value) return stationData.value;
    if (stationData.name) return stationData.name;
    if (stationData.label) return stationData.label;
    if (stationData.address) return stationData.address;
    
    // If it's an object but no recognizable properties, stringify safely
    return 'Station';
  }
  
  // Handle string data
  const stationString = String(stationData);
  
  // If it's already a clean station name, return it
  if (stationString.includes(' St') || stationString.includes(' Ave') || stationString.includes('Square')) {
    return stationString;
  }
  
  // If it's coordinates or unclear, try to extract meaningful info
  if (stationString.includes(',')) {
    // This might be coordinates, return a generic name
    return 'Station';
  }
  
  return stationString;
};

// Custom dotted line component for walking segments
const DottedLine = ({ height = 48, color = '#10b981' }) => {
  const dotCount = Math.floor(height / 8); // 6px dots with 2px spacing
  const dots = Array.from({ length: dotCount }, (_, index) => (
    <View
      key={index}
      style={{
        width: 3,
        height: 4,
        backgroundColor: color,
        marginBottom: 4,
        borderRadius: 1,
      }}
    />
  ));
  
  return (
    <View style={{ alignItems: 'center', height }}>
      {dots}
    </View>
  );
};

function TripResultsScreen({ route, navigation }) {
  const { routes, from, to } = route.params;
  const [selectedRouteIndex, setSelectedRouteIndex] = React.useState(0);
  
  if (!routes || routes.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
          <Text style={styles.errorText}>No routes found</Text>
          <Text style={styles.errorSubtext}>Please try a different search</Text>
        </View>
      </SafeAreaView>
    );
  }

  const mainRoute = routes[selectedRouteIndex];
  console.log('🎨 Rendering trip results:', mainRoute);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitle}>
            <Ionicons name="train" size={20} color="#2563eb" />
            <Text style={styles.headerTitleText}>Trip Results</Text>
          </View>
          <View style={styles.totalTimeContainer}>
            <Ionicons name="time-outline" size={16} color="#6b7280" />
            <Text style={styles.totalTimeText}>Total: {String(mainRoute.duration || 0)} min</Text>
          </View>
        </View>

        {/* Timeline */}
        <View style={styles.timelineContainer}>
          {mainRoute.legs.map((leg, index) => {
            const isWalk = leg.mode === 'walk';
            const isSubway = leg.mode === 'subway';
            // Detect bus routes by line name (M19, M4, B19, etc.)
            const line = leg.trainLine?.replace(' Line', '') || '';
            const isBus = line === 'M19' || line === 'M4' || line.startsWith('M') || line.startsWith('B') || (leg.mode === 'bus');
            
            // Debug logging to understand the data structure
            console.log('🚌 Debug leg data:', {
              mode: leg.mode,
              trainLine: leg.trainLine,
              line: line,
              isBus: isBus,
              isWalk: isWalk,
              isSubway: isSubway
            });
            const isLast = index === mainRoute.legs.length - 1;
            
            return (
              <View key={index}>
                {/* Timeline Step */}
                <View style={[styles.timelineStep, { position: 'relative' }]}>
                  {/* Connecting Line - positioned absolutely to extend across the full step */}
                  {!isLast && (
                    <View style={[
                      styles.connectingLine,
                      {
                        left: 16, // Center of the icon
                        top: 24, // Start after the icon
                        height: 80, // Extend to next step
                      }
                    ]}>
                      {isWalk ? (
                        <DottedLine height={80} color="#10b981" />
                      ) : (
                        <View style={[
                          styles.solidConnectingLine,
                          {
                            backgroundColor: getTrainLineColor(leg.trainLine?.replace(' Line', '') || '1'),
                            height: 80,
                          }
                        ]} />
                      )}
                    </View>
                  )}
                  
                  <View style={styles.timelineIconContainer}>
                    <View style={[
                      styles.timelineIcon,
                      isWalk ? styles.walkIcon : (isBus ? styles.busIcon : styles.trainIcon),
                      (isSubway || isBus) && { backgroundColor: getTrainLineColor(line || '1') }
                    ]}>
                      <Ionicons 
                        name={isWalk ? "walk" : (isBus ? "bus" : "train")} 
                        size={14} 
                        color={isWalk ? "#059669" : getTextColorForBackground(getTrainLineColor(line || '1'))}
                      />
                    </View>
                  </View>
                  
                  <View style={styles.timelineContent}>
                    <View style={styles.stepHeader}>
                      <Text style={styles.stepTitle}>
                        {isWalk ? 'Walk' : `${line} ${isBus ? 'Bus' : 'Train'}`}
                      </Text>
                      <Text style={styles.stepDuration}>{String(leg.duration || 0)} min</Text>
                    </View>
                    
                    <Text style={styles.stepFrom}>
                      From: {getStationName(leg.from)}
                    </Text>
                    
                    <Text style={styles.stepTo}>
                      To: {getStationName(leg.to)}
                    </Text>
                    
                    {(isSubway || isBus) && (
                      <Text style={styles.stepDetails}>
                        {String(leg.numStops || 0)} stops • {String(leg.headsign || 'Unknown')}
                      </Text>
                    )}
                    
                    {isWalk && leg.distance && (
                      <Text style={styles.stepDetails}>
                        {String(leg.distance)} miles
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Final Destination */}
        <View style={styles.destinationContainer}>
          <View style={styles.destinationIcon}>
            <Ionicons name="location" size={16} color="white" />
          </View>
          <View>
            <Text style={styles.destinationTitle}>Arrive at</Text>
            <Text style={styles.destinationText}>{to}</Text>
          </View>
        </View>

        {/* Alternative Routes */}
        {routes.length > 1 && (
          <View style={styles.alternativesContainer}>
            <Text style={styles.alternativesTitle}>Alternative Routes</Text>
            {routes.slice(1, 3).map((altRoute, index) => {
              const actualIndex = index + 1; // Since we're slicing from index 1
              const isSelected = selectedRouteIndex === actualIndex;
              
              return (
                <TouchableOpacity 
                  key={index} 
                  style={[styles.alternativeRoute, isSelected && styles.selectedAlternativeRoute]}
                  onPress={() => setSelectedRouteIndex(actualIndex)}
                >
                  <View style={styles.altRouteInfo}>
                    <Text style={[styles.altRouteDuration, isSelected && styles.selectedText]}>
                      {String(altRoute.duration || 0)} min
                    </Text>
                    <Text style={[styles.altRouteDetails, isSelected && styles.selectedText]}>
                      {altRoute.legs.filter(leg => leg.mode === 'subway' || leg.mode === 'bus').length} transit • 
                      {String(altRoute.totalWalk || 0)} min walk
                    </Text>
                  </View>
                  <Ionicons 
                    name={isSelected ? "checkmark-circle" : "chevron-forward"} 
                    size={16} 
                    color={isSelected ? "#10b981" : "#9ca3af"} 
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
    marginTop: 16,
    textAlign: 'center',
  },
  errorSubtext: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerTitleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginLeft: 8,
  },
  totalTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalTimeText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 6,
  },
  
  // Timeline Styles
  timelineContainer: {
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
  timelineStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  timelineIconContainer: {
    width: 32,
    alignItems: 'center',
    marginRight: 12,
  },
  timelineIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  walkIcon: {
    backgroundColor: '#10b981',
  },
  trainIcon: {
    backgroundColor: '#6366f1',
  },
  busIcon: {
    backgroundColor: '#f59e0b',
  },
  connectingLine: {
    position: 'absolute',
    width: 3,
    alignItems: 'center',
    zIndex: 1,
  },
  solidConnectingLine: {
    width: 3,
    borderRadius: 2,
  },
  timelineContent: {
    flex: 1,
    paddingTop: 2,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  stepDuration: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  stepFrom: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  stepTo: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  stepDetails: {
    fontSize: 11,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  
  // Destination Styles
  destinationContainer: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  destinationIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  destinationTitle: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  destinationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  
  // Alternative Routes Styles
  alternativesContainer: {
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
  alternativesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  alternativeRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  altRouteInfo: {
    flex: 1,
  },
  altRouteDuration: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  altRouteDetails: {
    fontSize: 11,
    color: '#6b7280',
  },
  selectedAlternativeRoute: {
    backgroundColor: '#f0fdf4',
    borderColor: '#10b981',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  selectedText: {
    color: '#10b981',
  },
});

export default TripResultsScreen;
