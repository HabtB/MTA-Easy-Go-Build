// LogBox configuration for MTA Easy Go
// Suppresses non-critical warnings during development

import { LogBox } from 'react-native';

// Suppress known warnings that don't affect functionality
LogBox.ignoreLogs([
  // Expo notifications web limitation
  '[expo-notifications] Listening to push token changes is not yet fully supported on web',
  // Expo Go notification limitations
  'expo-notifications: Android Push notifications',
  '`expo-notifications` functionality is not fully supported in Expo Go',
  'expo-notifications functionality is not fully supported in Expo Go',
  
  // React Native Web deprecation warnings
  '"shadow*" style props are deprecated. Use "boxShadow"',
  'props.pointerEvents is deprecated. Use style.pointerEvents',
  
  // Animation warnings in web environment
  'Animated: useNativeDriver is not supported because the native animated module is missing',
  
  // React DevTools recommendation (informational only)
  'Download the React DevTools for a better development experience',
  
  // Common React Native warnings that don't affect functionality
  'VirtualizedLists should never be nested inside plain ScrollViews',
  'componentWillReceiveProps has been renamed',
  'componentWillMount has been renamed',
  
  // Network timeout warnings during development
  'Network request failed',
  'Possible Unhandled Promise Rejection',
]);

// Custom console override for development
if (__DEV__) {
  const originalWarn = console.warn;
  console.warn = (...args) => {
    // Filter out specific warnings
    const message = args[0];
    if (typeof message === 'string') {
      // Skip useNativeDriver warnings
      if (message.includes('useNativeDriver')) return;
      
      // Skip shadow prop warnings
      if (message.includes('shadow*') || message.includes('shadowColor')) return;
      
      // Skip pointerEvents warnings
      if (message.includes('pointerEvents is deprecated')) return;
      
      // Skip expo-notifications web warnings
      if (message.includes('expo-notifications') && message.includes('web')) return;
    }
    
    // Show all other warnings
    originalWarn(...args);
  };
}

export default LogBox;
