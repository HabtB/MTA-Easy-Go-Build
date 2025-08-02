import { Platform } from 'react-native';
import axios from 'axios';

// Google Maps API Key from environment variables
// For Expo projects, we'll use a direct import approach
// You can set this directly here with your actual API key from the backend .env
export const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || 'YOUR_GOOGLE_MAPS_API_KEY_HERE';

// Get the appropriate base URL for different platforms and environments
const getApiBaseUrl = () => {
  if (__DEV__) {
    // Development configuration
    console.log('🔍 Platform.OS detected:', Platform.OS);
    
    if (Platform.OS === 'web') {
      console.log('📱 Using web configuration: localhost:3000');
      return 'http://localhost:3000/api/v1';
    } else if (Platform.OS === 'ios') {
      // iOS: Use localhost for simulator, IP for dev build
      // Note: Expo Go on physical device can't connect to custom IPs due to ATS
      // Use development build for physical device testing
      console.log('📱 Using iOS configuration: localhost:3000 (simulator) or requires dev build for device');
      return 'http://localhost:3000/api/v1';
    } else if (Platform.OS === 'android') {
      // Android emulator alias for host machine
      console.log('📱 Using Android configuration: 10.0.2.2:3000');
      return 'http://10.0.2.2:3000/api/v1';
    } else {
      // Fallback for other platforms
      console.log('📱 Using fallback configuration: 192.168.1.134:3000');
      return 'http://192.168.1.134:3000/api/v1';
    }
  } else {
    // Production configuration
    return process.env.EXPO_PUBLIC_API_BASE_URL_PROD || 'https://your-production-api.com/api/v1';
  }
};

export const API_BASE_URL = getApiBaseUrl();

// Create authenticated API instance with interceptor
export const api = axios.create({ 
  baseURL: API_BASE_URL,
  timeout: 60000 // 60 seconds for iOS ATS compatibility
});

// Add retry logic for network errors
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config } = error;
    
    // Don't retry if we've already retried or if it's not a network error
    if (config.__retryCount >= 2 || !error.code || !['ECONNABORTED', 'ECONNREFUSED', 'NETWORK_ERROR'].includes(error.code)) {
      return Promise.reject(error);
    }
    
    config.__retryCount = config.__retryCount || 0;
    config.__retryCount += 1;
    
    console.log(`Retry ${config.__retryCount}/2 for ${config.url}`);
    
    // Exponential backoff: 1s, 2s
    await sleep(1000 * config.__retryCount);
    
    return api(config);
  }
);

// Add auth interceptor to automatically include tokens
api.interceptors.request.use(async (config) => {
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    const token = await AsyncStorage.getItem('token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Added auth token to request:', config.url);
    }
    
    return config;
  } catch (error) {
    console.error('Error adding auth token:', error);
    return config;
  }
}, (error) => {
  return Promise.reject(error);
});

// Add response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.log('401 Unauthorized - clearing stored token');
      try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
      } catch (e) {
        console.error('Error clearing auth data:', e);
      }
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  SIGNUP: '/auth/signup',
  REFRESH: '/auth/refresh',
  
  // User
  PROFILE: '/users/profile',
  PREFERENCES: '/users/preferences',
  SAVED_PLACES: '/users/saved-places',
  
  // Trips
  PLAN_TRIP: '/trips',
  SUGGESTIONS: '/trips/suggestions',
  
  // Payments
  WALLET_BALANCE: '/payments/balance',
  PAYMENT_HISTORY: '/payments/history',
  ADD_FUNDS: '/payments/add-funds',
  
  // Notifications
  SUBSCRIBE: '/notifications/subscribe',
  ALERTS: '/notifications/alerts',
  
  // Health
  HEALTH: '/health',
  HEALTH_DB: '/health/database'
};

// Default headers for API requests
export const getAuthHeaders = async () => {
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    const token = await AsyncStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  } catch (error) {
    console.error('Error getting auth headers:', error);
    return {
      'Content-Type': 'application/json'
    };
  }
};

// API request helper
export const apiRequest = async (endpoint, options = {}) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers,
      ...options
    });
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
};
