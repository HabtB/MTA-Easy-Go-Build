// Jest setup for MTA Easy Go mobile app
// Mock native animated helper to prevent useNativeDriver warnings in tests

// Mock the native animated helper
jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper');

// Mock react-native-paper animations
jest.mock('react-native-paper', () => {
  const RNPaper = jest.requireActual('react-native-paper');
  
  // Override components that use animations to disable useNativeDriver
  return {
    ...RNPaper,
    ActivityIndicator: (props) => RNPaper.ActivityIndicator({
      ...props,
      animating: props.animating !== undefined ? props.animating : true,
    }),
    Button: (props) => RNPaper.Button({
      ...props,
      mode: props.mode || 'contained',
    }),
    Surface: (props) => RNPaper.Surface({
      ...props,
      elevation: props.elevation || 0,
    }),
  };
});

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock NetInfo
jest.mock('@react-native-community/netinfo', () => ({
  fetch: jest.fn(() => Promise.resolve({ isConnected: true })),
  addEventListener: jest.fn(() => jest.fn()),
}));

// Mock Toast
jest.mock('react-native-toast-message', () => ({
  show: jest.fn(),
  hide: jest.fn(),
}));

// Silence the warning about useNativeDriver
const originalConsoleWarn = console.warn;
console.warn = (...args) => {
  if (
    args[0] &&
    args[0].includes &&
    args[0].includes('useNativeDriver')
  ) {
    return;
  }
  originalConsoleWarn(...args);
};
