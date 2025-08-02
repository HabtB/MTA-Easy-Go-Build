import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import { useColorScheme, View, Text } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

// Import LogBox configuration to suppress non-critical warnings
import './logbox.config';

// Import API configuration
import { API_BASE_URL } from './config/api';

// Import Screens
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import HomeScreen from './screens/HomeScreen';
import TripPlannerScreen from './screens/TripPlannerScreen';
import TripResultsScreen from './screens/TripResultsScreen';
import LiveBoardsScreen from './screens/LiveBoardsScreen';
import AlertsScreen from './screens/AlertsScreen';
import ProfileScreen from './screens/ProfileScreen';
import PaymentsScreen from './screens/PaymentsScreen';
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Bottom Tab Navigator for authenticated users
const ProtectedTabs = () => {
  const scheme = useColorScheme();
  const theme = {
    colors: {
      primary: scheme === 'dark' ? '#64748b' : '#1e293b',
      background: scheme === 'dark' ? '#1f2937' : '#ffffff',
      surface: scheme === 'dark' ? '#374151' : '#f8fafc',
    }
  };

  return (
    <Tab.Navigator 
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Plan') {
            iconName = focused ? 'map' : 'map-outline';
          } else if (route.name === 'Live') {
            iconName = focused ? 'time' : 'time-outline';
          } else if (route.name === 'Alerts') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#059669',
        tabBarInactiveTintColor: '#6b7280',
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: '#e5e7eb',
        },
        headerStyle: {
          backgroundColor: '#1e293b',
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: 'MTA Easy Go' }}
      />
      <Tab.Screen 
        name="Plan" 
        component={TripPlannerScreen} 
        options={{ title: 'Trip Planner' }}
      />
      <Tab.Screen 
        name="Live" 
        component={LiveBoardsScreen} 
        options={{ title: 'Live Boards' }}
      />
      <Tab.Screen 
        name="Alerts" 
        component={AlertsScreen} 
        options={{ title: 'Service Alerts' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: 'My Profile' }}
      />
    </Tab.Navigator>
  );
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Request notification permissions
    Notifications.requestPermissionsAsync();
    
    // Check if user is already authenticated
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      // TEMPORARY: Bypass login for testing enhanced features
      if (!token) {
        // Set a temporary token for testing
        await AsyncStorage.setItem('token', 'temp-test-token');
        console.log('🚀 TEMP: Auto-login enabled for testing enhanced features');
      }
      setIsAuthenticated(true); // Always authenticate for testing
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsAuthenticated(true); // Still authenticate for testing
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <PaperProvider>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>Loading MTA Easy Go...</Text>
        </View>
      </PaperProvider>
    );
  }

  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!isAuthenticated ? (
            // Auth Stack
            <>
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Signup" component={SignupScreen} />
            </>
          ) : (
            // Main App Stack
            <>
              <Stack.Screen name="Main" component={ProtectedTabs} />
              <Stack.Screen 
                name="TripResults" 
                component={TripResultsScreen} 
                options={{ 
                  headerShown: true,
                  title: 'Trip Results',
                  headerStyle: { backgroundColor: '#1e293b' },
                  headerTintColor: '#ffffff'
                }}
              />
              <Stack.Screen 
                name="Payments" 
                component={PaymentsScreen} 
                options={{ 
                  headerShown: true,
                  title: 'OMNY Wallet',
                  headerStyle: { backgroundColor: '#1e293b' },
                  headerTintColor: '#ffffff'
                }}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
      <StatusBar style="auto" />
    </PaperProvider>
  );
}
